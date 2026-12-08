const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'marketpulse_unit_test_secret_32_characters_min';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.LOGIN_RATE_LIMIT_MAX = '8';

const User = require('../models/User');
const { USER_ROLES } = require('../utils/constants');

/**
 * In-memory Mongoose User store adapter for deterministic HTTP + middleware + bcrypt + JWT tests
 * when a standalone mongod process is not running locally.
 */
const installInMemoryUserStore = () => {
  const store = new Map();

  const wrapUser = (doc) => {
    const instance = new User(doc);
    instance.isNew = false;
    instance.save = async function saveMock() {
      if (instance.isModified('password')) {
        instance.password = await bcrypt.hash(instance.password, 10);
        instance.passwordChangedAt = new Date();
        instance.tokenVersion = (instance.tokenVersion || 0) + 1;
      }
      instance.updatedAt = new Date();
      store.set(instance._id.toString(), {
        _id: instance._id,
        name: instance.name,
        email: instance.email,
        password: instance.password,
        role: instance.role,
        isActive: instance.isActive,
        passwordChangedAt: instance.passwordChangedAt,
        tokenVersion: instance.tokenVersion,
        createdAt: instance.createdAt,
        updatedAt: instance.updatedAt,
      });
      return instance;
    };
    return instance;
  };

  const makeQuery = (resolver) => {
    const query = {
      _lean: false,
      _select: '',
      _sort: null,
      lean() {
        this._lean = true;
        return this;
      },
      select(fields) {
        this._select = fields;
        return this;
      },
      sort(sortObj) {
        this._sort = sortObj;
        return this;
      },
      then(onFulfilled, onRejected) {
        return Promise.resolve()
          .then(() => resolver(this))
          .then(onFulfilled, onRejected);
      },
    };
    return query;
  };

  const matchesFilter = (record, filter = {}) => {
    for (const [key, val] of Object.entries(filter)) {
      if (key === '$or') {
        const anyMatch = val.some((sub) => matchesFilter(record, sub));
        if (!anyMatch) return false;
      } else if (val && typeof val === 'object' && '$ne' in val) {
        if (String(record[key]) === String(val.$ne)) return false;
      } else if (val && typeof val === 'object' && '$in' in val) {
        if (!val.$in.includes(record[key])) return false;
      } else if (val instanceof RegExp) {
        if (!val.test(String(record[key] || ''))) return false;
      } else if (record[key] !== val) {
        return false;
      }
    }
    return true;
  };

  User.findOne = (filter) =>
    makeQuery(() => {
      for (const rec of store.values()) {
        if (matchesFilter(rec, filter)) {
          return wrapUser(rec);
        }
      }
      return null;
    });

  User.findById = (id) =>
    makeQuery(() => {
      const rec = store.get(String(id));
      return rec ? wrapUser(rec) : null;
    });

  User.find = (filter) =>
    makeQuery(() => {
      const results = [];
      for (const rec of store.values()) {
        if (matchesFilter(rec, filter)) {
          results.push(wrapUser(rec));
        }
      }
      return results;
    });

  User.create = async (payload) => {
    const doc = new User(payload);
    await doc.validate();
    const hashed = await bcrypt.hash(doc.password, 10);
    const now = new Date();
    const record = {
      _id: doc._id || new mongoose.Types.ObjectId(),
      name: doc.name,
      email: doc.email,
      password: hashed,
      role: doc.role,
      isActive: doc.isActive,
      tokenVersion: 0,
      createdAt: now,
      updatedAt: now,
    };
    store.set(record._id.toString(), record);
    return wrapUser(record);
  };

  User.findByIdAndUpdate = (id, updates) =>
    makeQuery(() => {
      const rec = store.get(String(id));
      if (!rec) return null;
      const updated = { ...rec, ...updates, updatedAt: new Date() };
      store.set(String(id), updated);
      return wrapUser(updated);
    });

  User.findByIdAndDelete = (id) =>
    makeQuery(() => {
      const rec = store.get(String(id));
      if (!rec) return null;
      store.delete(String(id));
      return wrapUser(rec);
    });

  return store;
};

const store = installInMemoryUserStore();
const app = require('../app');
const { bootstrapAdminIfConfigured } = require('../services/authService');

const createAgentWithCsrf = async () => {
  const agent = request.agent(app);
  const csrfRes = await agent.get('/api/auth/csrf-token').expect(200);
  return { agent, csrfToken: csrfRes.body.csrfToken };
};

test.beforeEach(() => {
  store.clear();
});

test('Health endpoint returns 200 OK', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'MarketPulse API');
});

test('CSRF and Origin validation protect state-changing endpoints', async () => {
  const missingCsrf = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test', email: 't@example.com', password: 'Password123' })
    .expect(403);
  assert.match(missingCsrf.body.message, /csrf/i);

  const { agent, csrfToken } = await createAgentWithCsrf();
  const badOrigin = await agent
    .post('/api/auth/register')
    .set('Origin', 'https://untrusted.example.com')
    .set('X-CSRF-Token', csrfToken)
    .send({ name: 'Test', email: 't@example.com', password: 'Password123' })
    .expect(403);
  assert.match(badOrigin.body.message, /origin/i);
});

test('Registration enforces password hashing, duplicate email check, HttpOnly cookie, and blocks admin self-signup', async () => {
  const { agent, csrfToken } = await createAgentWithCsrf();

  await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Privileged Attempt',
      email: 'priv@example.com',
      password: 'Password123',
      role: USER_ROLES.ADMIN,
    })
    .expect(403);

  const regRes = await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Priya Patel',
      email: 'priya@abcjewellery.com',
      password: 'Password123',
    })
    .expect(201);

  assert.equal(regRes.body.user.role, USER_ROLES.SALES_REPRESENTATIVE);
  assert.equal(regRes.body.user.password, undefined);
  assert.equal(regRes.body.token, undefined);

  const authCookie = (regRes.headers['set-cookie'] || []).find((c) => c.startsWith('mp_token='));
  assert.ok(authCookie && /HttpOnly/i.test(authCookie));

  const storedRecord = Array.from(store.values()).find((u) => u.email === 'priya@abcjewellery.com');
  assert.ok(storedRecord);
  assert.notEqual(storedRecord.password, 'Password123');
  assert.equal(await bcrypt.compare('Password123', storedRecord.password), true);

  await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Priya Dup',
      email: 'priya@abcjewellery.com',
      password: 'Password123',
    })
    .expect(409);
});

test('Login, /api/auth/me, logout, invalid/expired token rejection, profile update, and password change', async () => {
  await User.create({
    name: 'Rahul Sharma',
    email: 'rahul@abcjewellery.com',
    password: 'Password123',
    role: USER_ROLES.SALES_REPRESENTATIVE,
  });

  const sessionA = await createAgentWithCsrf();

  await sessionA.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', sessionA.csrfToken)
    .send({ email: 'rahul@abcjewellery.com', password: 'WrongPassword1' })
    .expect(401);

  const loginRes = await sessionA.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', sessionA.csrfToken)
    .send({ email: 'rahul@abcjewellery.com', password: 'Password123' })
    .expect(200);
  assert.equal(loginRes.body.token, undefined);

  const meRes = await sessionA.agent.get('/api/auth/me').expect(200);
  assert.equal(meRes.body.user.email, 'rahul@abcjewellery.com');

  await request(app).get('/api/auth/me').expect(401);
  await request(app).get('/api/auth/me').set('Cookie', ['mp_token=bad.token']).expect(401);

  const expiredToken = jwt.sign(
    { sub: '507f1f77bcf86cd799439011', role: USER_ROLES.SALES_REPRESENTATIVE },
    process.env.JWT_SECRET,
    { expiresIn: -5 }
  );
  await request(app).get('/api/auth/me').set('Cookie', [`mp_token=${expiredToken}`]).expect(401);

  // Profile update
  const updRes = await sessionA.agent
    .put('/api/auth/profile')
    .set('X-CSRF-Token', sessionA.csrfToken)
    .send({ name: 'Rahul Updated', email: 'rahul.updated@abcjewellery.com', role: USER_ROLES.ADMIN })
    .expect(200);
  assert.equal(updRes.body.user.name, 'Rahul Updated');
  assert.equal(updRes.body.user.role, USER_ROLES.SALES_REPRESENTATIVE);

  // Second session before password change
  const sessionB = await createAgentWithCsrf();
  await sessionB.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', sessionB.csrfToken)
    .send({ email: 'rahul.updated@abcjewellery.com', password: 'Password123' })
    .expect(200);

  // Change password invalidates sessionB while keeping sessionA active with rotated cookie
  await sessionA.agent
    .put('/api/auth/change-password')
    .set('X-CSRF-Token', sessionA.csrfToken)
    .send({
      currentPassword: 'Password123',
      newPassword: 'NewPassword456',
      confirmPassword: 'NewPassword456',
    })
    .expect(200);

  await sessionA.agent.get('/api/auth/me').expect(200);
  await sessionB.agent.get('/api/auth/me').expect(401);

  // Logout
  await sessionA.agent
    .post('/api/auth/logout')
    .set('X-CSRF-Token', sessionA.csrfToken)
    .expect(200);
  await sessionA.agent.get('/api/auth/me').expect(401);
});

test('All 4 roles enforce RBAC permissions and login rate limiter triggers on excessive attempts', async () => {
  await bootstrapAdminIfConfigured({
    name: 'Admin User',
    email: 'admin@marketpulse.local',
    password: 'AdminPassword123',
  });

  const adminSession = await createAgentWithCsrf();
  await adminSession.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', adminSession.csrfToken)
    .send({ email: 'admin@marketpulse.local', password: 'AdminPassword123' })
    .expect(200);

  for (const [role, email] of [
    [USER_ROLES.SALES_MANAGER, 'sm@marketpulse.local'],
    [USER_ROLES.SALES_REPRESENTATIVE, 'rep@marketpulse.local'],
    [USER_ROLES.MARKETING_MANAGER, 'mm@marketpulse.local'],
  ]) {
    await adminSession.agent
      .post('/api/users')
      .set('X-CSRF-Token', adminSession.csrfToken)
      .send({ name: role, email, password: 'Password123', role })
      .expect(201);
  }

  await adminSession.agent.get('/api/rbac-test/admin').expect(200);
  await adminSession.agent.get('/api/rbac-test/marketing').expect(200);

  const smSession = await createAgentWithCsrf();
  await smSession.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', smSession.csrfToken)
    .send({ email: 'sm@marketpulse.local', password: 'Password123' })
    .expect(200);
  await smSession.agent.get('/api/rbac-test/admin').expect(403);
  await smSession.agent.get('/api/rbac-test/sales-management').expect(200);
  await smSession.agent.get('/api/rbac-test/marketing').expect(403);

  const repSession = await createAgentWithCsrf();
  await repSession.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', repSession.csrfToken)
    .send({ email: 'rep@marketpulse.local', password: 'Password123' })
    .expect(200);
  await repSession.agent.get('/api/rbac-test/sales-management').expect(403);
  await repSession.agent.get('/api/rbac-test/sales-workspace').expect(200);

  const mmSession = await createAgentWithCsrf();
  await mmSession.agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', mmSession.csrfToken)
    .send({ email: 'mm@marketpulse.local', password: 'Password123' })
    .expect(200);
  await mmSession.agent.get('/api/rbac-test/sales-workspace').expect(403);
  await mmSession.agent.get('/api/rbac-test/marketing').expect(200);

  // Trigger login rate limiter (LOGIN_RATE_LIMIT_MAX=8, already made 4 logins above)
  let got429 = false;
  for (let i = 0; i < 6; i += 1) {
    const res = await mmSession.agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', mmSession.csrfToken)
      .send({ email: 'mm@marketpulse.local', password: 'WrongPassword1' });
    if (res.status === 429) {
      got429 = true;
      break;
    }
  }
  assert.equal(got429, true, 'Expected login rate limiter to return HTTP 429');
});

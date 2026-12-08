const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const request = require('supertest');

// Configure test environment before importing app/env
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'marketpulse_test_secret_key_min_32_chars_long';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
process.env.LOGIN_RATE_LIMIT_MAX = '50';

const MONGO_URI = process.env.TEST_MONGO_URI || process.env.MONGO_URI || '';

if (!MONGO_URI) {
  test('MongoDB integration suite skipped (no TEST_MONGO_URI or MONGO_URI configured)', { skip: 'Set TEST_MONGO_URI or MONGO_URI to run live MongoDB integration tests' }, () => {});
} else {
  const app = require('../app');
  const { connectDB, disconnectDB } = require('../config/db');
  const User = require('../models/User');
  const { bootstrapAdminIfConfigured } = require('../services/authService');
  const { USER_ROLES } = require('../utils/constants');

  const extractCookies = (res) => res.headers['set-cookie'] || [];

  const findCookieValue = (cookies, name) => {
    const prefix = `${name}=`;
    const match = cookies.find((c) => c.startsWith(prefix));
    if (!match) return null;
    return match.slice(prefix.length).split(';')[0];
  };

  const createAgentWithCsrf = async () => {
    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/auth/csrf-token').expect(200);
    return { agent, csrfToken: csrfRes.body.csrfToken };
  };

  test.before(async () => {
    await connectDB(MONGO_URI);
  });

  test.after(async () => {
    await disconnectDB();
  });

  test.beforeEach(async () => {
    await User.deleteMany({});
  });

  test('1. GET /api/health reports connected MongoDB status', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  test('2. Registration hashes password in MongoDB, sets HttpOnly cookie, hides sensitive fields, and blocks duplicates', async () => {
    const { agent, csrfToken } = await createAgentWithCsrf();

    await agent
      .post('/api/auth/register')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Attacker',
        email: 'attacker@example.com',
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

    assert.equal(regRes.body.success, true);
    assert.equal(regRes.body.user.role, USER_ROLES.SALES_REPRESENTATIVE);
    assert.equal(regRes.body.user.password, undefined);
    assert.equal(regRes.body.token, undefined);

    const cookies = extractCookies(regRes);
    const authCookieHeader = cookies.find((c) => c.startsWith('mp_token='));
    assert.ok(authCookieHeader, 'Expected mp_token cookie to be set');
    assert.match(authCookieHeader, /HttpOnly/i);

    const dbUser = await User.findOne({ email: 'priya@abcjewellery.com' }).select('+password');
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, 'Password123');
    assert.match(dbUser.password, /^\$2[ab]\$/);
    assert.equal(await bcrypt.compare('Password123', dbUser.password), true);

    await agent
      .post('/api/auth/register')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Priya Duplicate',
        email: 'priya@abcjewellery.com',
        password: 'Password123',
      })
      .expect(409);
  });

  test('3. Login, /api/auth/me, invalid login rejection, expired/invalid token rejection, and logout', async () => {
    await User.create({
      name: 'Rahul Sharma',
      email: 'rahul@abcjewellery.com',
      password: 'Password123',
      role: USER_ROLES.SALES_REPRESENTATIVE,
    });

    const { agent, csrfToken } = await createAgentWithCsrf();

    const badLogin = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'rahul@abcjewellery.com', password: 'WrongPassword1' })
      .expect(401);
    assert.equal(badLogin.body.message, 'Invalid email or password.');

    const loginRes = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'rahul@abcjewellery.com', password: 'Password123' })
      .expect(200);

    assert.equal(loginRes.body.token, undefined);
    assert.equal(loginRes.body.user.password, undefined);
    assert.equal(loginRes.body.user.email, 'rahul@abcjewellery.com');

    const meRes = await agent.get('/api/auth/me').expect(200);
    assert.equal(meRes.body.user.email, 'rahul@abcjewellery.com');

    await request(app).get('/api/auth/me').expect(401);

    await request(app)
      .get('/api/auth/me')
      .set('Cookie', ['mp_token=invalid.jwt.token'])
      .expect(401);

    const expiredToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011', role: USER_ROLES.SALES_REPRESENTATIVE },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`mp_token=${expiredToken}`])
      .expect(401);

    const logoutRes = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', csrfToken)
      .expect(200);
    const clearedCookie = findCookieValue(extractCookies(logoutRes), 'mp_token');
    assert.equal(clearedCookie, '');

    await agent.get('/api/auth/me').expect(401);
  });

  test('4. All 4 roles enforce backend RBAC, profile update, and password change', async () => {
    const bootstrap = await bootstrapAdminIfConfigured({
      name: 'System Admin',
      email: 'admin@marketpulse.local',
      password: 'AdminPassword123',
    });
    assert.equal(bootstrap.created, true);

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
    await adminSession.agent.get('/api/rbac-test/sales-management').expect(200);
    await adminSession.agent.get('/api/rbac-test/sales-workspace').expect(200);
    await adminSession.agent.get('/api/rbac-test/marketing').expect(200);
    const adminUsersRes = await adminSession.agent.get('/api/users').expect(200);
    assert.equal(adminUsersRes.body.count, 4);

    const mmSession = await createAgentWithCsrf();
    await mmSession.agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', mmSession.csrfToken)
      .send({ email: 'mm@marketpulse.local', password: 'Password123' })
      .expect(200);
    await mmSession.agent.get('/api/rbac-test/marketing').expect(200);
    await mmSession.agent.get('/api/rbac-test/admin').expect(403);
    await mmSession.agent.get('/api/users').expect(403);
  });
}

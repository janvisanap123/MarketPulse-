const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'marketpulse_phase3_test_secret_32_chars_minimum';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.LOGIN_RATE_LIMIT_MAX = '100';

const User = require('../models/User');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const Campaign = require('../models/Campaign');
const CampaignAccount = require('../models/CampaignAccount');
const { USER_ROLES, ACTIVITY_TYPES } = require('../utils/constants');
const {
  calculateScoreBreakdown,
  getIntentClassification,
} = require('../services/intentScoringService');

/**
 * Lightweight in-memory Mongoose model adapter for deterministic Phase 3 HTTP,
 * RBAC, deduplication, scoring, and campaign analytics tests without requiring a live mongod.
 */
const installInMemoryPhase3Stores = () => {
  const stores = {
    users: new Map(),
    companies: new Map(),
    contacts: new Map(),
    leads: new Map(),
    activities: new Map(),
    campaigns: new Map(),
    campaignAccounts: new Map(),
  };

  const toPlain = (doc) =>
    doc && typeof doc.toObject === 'function' ? doc.toObject({ transform: false }) : { ...doc };

  const getByPath = (obj, path) => {
    const parts = path.split('.');
    let cur = obj;
    for (const part of parts) {
      if (cur == null) return undefined;
      cur = cur[part];
    }
    return cur;
  };

  const valueMatches = (actual, expected) => {
    if (expected instanceof RegExp) {
      return expected.test(String(actual || ''));
    }
    if (expected && typeof expected === 'object' && !Array.isArray(expected) && !(expected instanceof mongoose.Types.ObjectId) && !(expected instanceof Date)) {
      if ('$ne' in expected) return String(actual) !== String(expected.$ne);
      if ('$in' in expected) return expected.$in.some((v) => String(v) === String(actual));
      if ('$gte' in expected) return Number(actual) >= Number(expected.$gte);
      if ('$lte' in expected) return Number(actual) <= Number(expected.$lte);
    }
    if (Array.isArray(actual)) {
      return actual.some((v) => String(v) === String(expected));
    }
    if (expected === null || expected === undefined) {
      return actual === expected || actual === null || actual === undefined;
    }
    return String(actual) === String(expected);
  };

  const matchesFilter = (record, filter = {}) => {
    for (const [key, val] of Object.entries(filter)) {
      if (key === '$or') {
        if (!val.some((sub) => matchesFilter(record, sub))) return false;
      } else if (key === '$and') {
        if (!val.every((sub) => matchesFilter(record, sub))) return false;
      } else {
        const actual = getByPath(record, key);
        if (!valueMatches(actual, val)) return false;
      }
    }
    return true;
  };

  const applyPopulate = (rec, populateList) => {
    if (!rec) return rec;
    const copy = { ...rec };
    for (const { path, select } of populateList) {
      const targetStores = {
        companyId: stores.companies,
        contactId: stores.contacts,
        assignedTo: stores.users,
        createdBy: stores.users,
        campaignId: stores.campaigns,
      };
      if (path === 'notes.createdBy' && Array.isArray(copy.notes)) {
        copy.notes = copy.notes.map((n) => ({
          ...n,
          createdBy: n.createdBy ? pickFields(stores.users.get(String(n.createdBy)), select) : null,
        }));
      } else if (targetStores[path] && copy[path]) {
        const refId = copy[path]._id ? String(copy[path]._id) : String(copy[path]);
        const target = targetStores[path].get(refId);
        copy[path] = target ? pickFields(target, select) : null;
      }
    }
    return copy;
  };

  const pickFields = (obj, selectStr) => {
    if (!obj) return null;
    const base = { ...obj };
    delete base.password;
    if (!selectStr) return base;
    const fields = selectStr.split(/\s+/).filter(Boolean);
    const out = { _id: base._id };
    for (const f of fields) {
      if (f in base) out[f] = base[f];
    }
    return out;
  };

  const makeQuery = (resolver, ModelClass, store) => {
    const state = {
      populates: [],
      sortObj: null,
      skipNum: 0,
      limitNum: null,
      selectStr: '',
      isLean: false,
    };
    const q = {
      populate(path, select) {
        state.populates.push({ path, select });
        return q;
      },
      sort(sortObj) {
        state.sortObj = sortObj;
        return q;
      },
      skip(n) {
        state.skipNum = n;
        return q;
      },
      limit(n) {
        state.limitNum = n;
        return q;
      },
      select(s) {
        state.selectStr = s;
        return q;
      },
      lean() {
        state.isLean = true;
        return q;
      },
      then(onFulfilled, onRejected) {
        return Promise.resolve()
          .then(() => resolver(state, ModelClass, store))
          .then(onFulfilled, onRejected);
      },
    };
    return q;
  };

  const bindModel = (ModelClass, store, { beforeCreate } = {}) => {
    const wrapDoc = (rec) => {
      const instance = new ModelClass(rec);
      instance.isNew = false;
      instance.save = async function saveMock() {
        await instance.validate();
        const plain = toPlain(instance);
        plain.updatedAt = new Date();
        store.set(String(plain._id), plain);
        return instance;
      };
      return instance;
    };

    ModelClass.find = (filter = {}) =>
      makeQuery((state) => {
        let results = [];
        for (const rec of store.values()) {
          if (matchesFilter(rec, filter)) {
            results.push(rec);
          }
        }
        if (state.sortObj) {
          const entries = Object.entries(state.sortObj);
          results.sort((a, b) => {
            for (const [k, dir] of entries) {
              const av = a[k] ?? 0;
              const bv = b[k] ?? 0;
              if (av < bv) return dir === 1 ? -1 : 1;
              if (av > bv) return dir === 1 ? 1 : -1;
            }
            return 0;
          });
        }
        if (state.skipNum) results = results.slice(state.skipNum);
        if (state.limitNum !== null) results = results.slice(0, state.limitNum);
        results = results.map((r) => applyPopulate(r, state.populates));
        return state.isLean ? results : results.map((r) => wrapDoc(r));
      });

    ModelClass.findOne = (filter = {}) =>
      makeQuery((state) => {
        for (const rec of store.values()) {
          if (matchesFilter(rec, filter)) {
            const populated = applyPopulate(rec, state.populates);
            return state.isLean ? populated : wrapDoc(populated);
          }
        }
        return null;
      });

    ModelClass.findById = (id) =>
      makeQuery((state) => {
        const rec = store.get(String(id));
        if (!rec) return null;
        const populated = applyPopulate(rec, state.populates);
        return state.isLean ? populated : wrapDoc(populated);
      });

    ModelClass.countDocuments = async (filter = {}) => {
      let count = 0;
      for (const rec of store.values()) {
        if (matchesFilter(rec, filter)) count += 1;
      }
      return count;
    };

    ModelClass.exists = async (filter = {}) => {
      for (const rec of store.values()) {
        if (matchesFilter(rec, filter)) return { _id: rec._id };
      }
      return null;
    };

    ModelClass.create = async (payload) => {
      const doc = new ModelClass(payload);
      await doc.validate();
      const plain = toPlain(doc);
      if (beforeCreate) await beforeCreate(plain, store);
      const now = new Date();
      plain._id = plain._id || new mongoose.Types.ObjectId();
      plain.createdAt = plain.createdAt || now;
      plain.updatedAt = now;
      store.set(String(plain._id), plain);
      return wrapDoc(plain);
    };

    ModelClass.findByIdAndUpdate = (id, updates) =>
      makeQuery((state) => {
        const rec = store.get(String(id));
        if (!rec) return null;
        const next = { ...rec, ...updates, updatedAt: new Date() };
        store.set(String(id), next);
        return state.isLean ? next : wrapDoc(next);
      });

    ModelClass.findByIdAndDelete = (id) =>
      makeQuery(() => {
        const rec = store.get(String(id));
        if (!rec) return null;
        store.delete(String(id));
        return wrapDoc(rec);
      });

    ModelClass.findOneAndDelete = (filter) =>
      makeQuery(() => {
        for (const [key, rec] of store.entries()) {
          if (matchesFilter(rec, filter)) {
            store.delete(key);
            return wrapDoc(rec);
          }
        }
        return null;
      });

    ModelClass.deleteMany = async (filter = {}) => {
      let deletedCount = 0;
      for (const [key, rec] of Array.from(store.entries())) {
        if (matchesFilter(rec, filter)) {
          store.delete(key);
          deletedCount += 1;
        }
      }
      return { deletedCount };
    };

    ModelClass.updateMany = async (filter = {}, updateObj = {}) => {
      let modifiedCount = 0;
      for (const [key, rec] of store.entries()) {
        if (matchesFilter(rec, filter)) {
          const next = { ...rec };
          if (updateObj.$set) Object.assign(next, updateObj.$set);
          if (updateObj.$inc) {
            for (const [f, amt] of Object.entries(updateObj.$inc)) {
              next[f] = (Number(next[f]) || 0) + amt;
            }
          }
          next.updatedAt = new Date();
          store.set(key, next);
          modifiedCount += 1;
        }
      }
      return { modifiedCount };
    };

    ModelClass.bulkWrite = async (ops) => {
      for (const op of ops) {
        if (op.updateOne) {
          const { filter, update } = op.updateOne;
          let exists = false;
          for (const rec of store.values()) {
            if (matchesFilter(rec, filter)) {
              exists = true;
              break;
            }
          }
          if (!exists && update.$setOnInsert) {
            await ModelClass.create(update.$setOnInsert);
          }
        }
      }
      return { ok: 1 };
    };
  };

  bindModel(User, stores.users, {
    beforeCreate: async (plain) => {
      plain.password = await bcrypt.hash(plain.password, 10);
      plain.tokenVersion = 0;
    },
  });
  bindModel(Company, stores.companies);
  bindModel(Contact, stores.contacts);
  bindModel(Lead, stores.leads);
  bindModel(Activity, stores.activities, {
    beforeCreate: async (plain, store) => {
      if (plain.dedupKey) {
        for (const rec of store.values()) {
          if (rec.dedupKey === plain.dedupKey) {
            const err = new Error('Duplicate key');
            err.code = 11000;
            throw err;
          }
        }
      }
    },
  });
  bindModel(Campaign, stores.campaigns);
  bindModel(CampaignAccount, stores.campaignAccounts);

  return stores;
};

const stores = installInMemoryPhase3Stores();
const app = require('../app');

const createAuthenticatedAgent = async (userPayload) => {
  const user = await User.create(userPayload);
  const agent = request.agent(app);
  const csrfRes = await agent.get('/api/auth/csrf-token').expect(200);
  const csrfToken = csrfRes.body.csrfToken;
  await agent
    .post('/api/auth/login')
    .set('X-CSRF-Token', csrfToken)
    .send({ email: userPayload.email, password: userPayload.password })
    .expect(200);
  return { agent, csrfToken, user: user.toSafeJSON() };
};

test.beforeEach(() => {
  Object.values(stores).forEach((s) => s.clear());
});

test('Intent scoring engine calculates PDF scenario (=80 High Intent), bands, and 100 cap', () => {
  assert.equal(getIntentClassification(0), 'Low Intent');
  assert.equal(getIntentClassification(39), 'Low Intent');
  assert.equal(getIntentClassification(40), 'Medium Intent');
  assert.equal(getIntentClassification(69), 'Medium Intent');
  assert.equal(getIntentClassification(70), 'High Intent');
  assert.equal(getIntentClassification(100), 'High Intent');

  const pdfScenario = calculateScoreBreakdown([
    { eventType: ACTIVITY_TYPES.HOMEPAGE_VISIT, pointsAwarded: 5, timestamp: new Date() },
    { eventType: ACTIVITY_TYPES.PRODUCT_VISIT, pointsAwarded: 10, timestamp: new Date() },
    { eventType: ACTIVITY_TYPES.PRICING_VISIT, pointsAwarded: 20, timestamp: new Date() },
    { eventType: ACTIVITY_TYPES.BROCHURE_DOWNLOAD, pointsAwarded: 15, timestamp: new Date() },
    { eventType: ACTIVITY_TYPES.CONTACT_SUBMISSION, pointsAwarded: 30, timestamp: new Date() },
  ]);
  assert.equal(pdfScenario.rawScore, 80);
  assert.equal(pdfScenario.intentScore, 80);
  assert.equal(pdfScenario.intentClassification, 'High Intent');
  assert.equal(pdfScenario.isCapped, false);

  const capped = calculateScoreBreakdown([
    { eventType: ACTIVITY_TYPES.CONTACT_SUBMISSION, pointsAwarded: 30 },
    { eventType: ACTIVITY_TYPES.CONTACT_SUBMISSION, pointsAwarded: 30 },
    { eventType: ACTIVITY_TYPES.PRICING_VISIT, pointsAwarded: 20 },
    { eventType: ACTIVITY_TYPES.PRICING_VISIT, pointsAwarded: 20 },
    { eventType: ACTIVITY_TYPES.BROCHURE_DOWNLOAD, pointsAwarded: 15 },
  ]);
  assert.equal(capped.rawScore, 115);
  assert.equal(capped.intentScore, 100);
  assert.equal(capped.intentClassification, 'High Intent');
  assert.equal(capped.isCapped, true);
});

test('Company CRUD, search, filter, sort by intentScore, and pagination', async () => {
  const { agent, csrfToken } = await createAuthenticatedAgent({
    name: 'Admin User',
    email: 'admin@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.ADMIN,
  });

  const c1 = await agent
    .post('/api/companies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      companyName: 'ABC Jewellery',
      website: 'https://abcjewellery.example.com',
      industry: 'Jewellery',
      companySize: 'Medium',
      location: 'Mumbai',
      country: 'India',
      phone: '+91-9876543210',
      email: 'info@abcjewellery.example.com',
      description: 'Leading jewellery retailer',
      employeeCount: 120,
      annualRevenue: 15000000,
    })
    .expect(201);

  assert.equal(c1.body.company.intentScore, 0);
  assert.equal(c1.body.company.intentClassification, 'Low Intent');

  const c2 = await agent
    .post('/api/companies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      companyName: 'Royal Gold Works',
      industry: 'Jewellery',
      companySize: 'Large',
      location: 'Surat',
      country: 'India',
    })
    .expect(201);

  await agent
    .post('/api/companies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      companyName: 'TechNova Retail',
      industry: 'Retail',
      companySize: 'Small',
      location: 'Bengaluru',
      country: 'India',
    })
    .expect(201);

  // Update company
  const updated = await agent
    .put(`/api/companies/${c2.body.company._id}`)
    .set('X-CSRF-Token', csrfToken)
    .send({ phone: '+91-9000000001' })
    .expect(200);
  assert.equal(updated.body.company.phone, '+91-9000000001');

  // Filter by industry and paginate
  const filtered = await agent
    .get('/api/companies?industry=Jewellery&page=1&limit=1&sortBy=companyName&sortOrder=asc')
    .expect(200);
  assert.equal(filtered.body.companies.length, 1);
  assert.equal(filtered.body.companies[0].companyName, 'ABC Jewellery');
  assert.equal(filtered.body.pagination.total, 2);
  assert.equal(filtered.body.pagination.totalPages, 2);

  // Search by name
  const searched = await agent.get('/api/companies?search=Royal').expect(200);
  assert.equal(searched.body.companies.length, 1);
  assert.equal(searched.body.companies[0].companyName, 'Royal Gold Works');

  // Delete company
  await agent
    .delete(`/api/companies/${c2.body.company._id}`)
    .set('X-CSRF-Token', csrfToken)
    .expect(200);
  await agent.get(`/api/companies/${c2.body.company._id}`).expect(404);
});

test('Contact CRUD prevents invalid company references and associates with Company', async () => {
  const { agent, csrfToken } = await createAuthenticatedAgent({
    name: 'Sales Manager',
    email: 'sm@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.SALES_MANAGER,
  });

  const companyRes = await agent
    .post('/api/companies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      companyName: 'ABC Jewellery',
      industry: 'Jewellery',
      location: 'Mumbai',
      companySize: 'Medium',
    })
    .expect(201);
  const companyId = companyRes.body.company._id;

  // Non-existent companyId -> 404
  await agent
    .post('/api/contacts')
    .set('X-CSRF-Token', csrfToken)
    .send({
      firstName: 'Rahul',
      lastName: 'Sharma',
      email: 'rahul@abcjewellery.com',
      companyId: new mongoose.Types.ObjectId().toString(),
    })
    .expect(404);

  // Malformed companyId -> 400
  await agent
    .post('/api/contacts')
    .set('X-CSRF-Token', csrfToken)
    .send({
      firstName: 'Rahul',
      lastName: 'Sharma',
      email: 'rahul@abcjewellery.com',
      companyId: 'not-an-objectid',
    })
    .expect(400);

  // Valid contact
  const contactRes = await agent
    .post('/api/contacts')
    .set('X-CSRF-Token', csrfToken)
    .send({
      firstName: 'Rahul',
      lastName: 'Sharma',
      email: 'rahul@abcjewellery.com',
      phone: '+91-9876543210',
      designation: 'CEO',
      companyId,
    })
    .expect(201);

  const contactId = contactRes.body.contact._id;

  // Duplicate contact email in same company -> 409
  await agent
    .post('/api/contacts')
    .set('X-CSRF-Token', csrfToken)
    .send({
      firstName: 'Rahul',
      lastName: 'Dup',
      email: 'rahul@abcjewellery.com',
      companyId,
    })
    .expect(409);

  // List contacts filtered by companyId
  const listRes = await agent.get(`/api/contacts?companyId=${companyId}`).expect(200);
  assert.equal(listRes.body.contacts.length, 1);

  // Update contact
  const updRes = await agent
    .put(`/api/contacts/${contactId}`)
    .set('X-CSRF-Token', csrfToken)
    .send({ designation: 'Managing Director' })
    .expect(200);
  assert.equal(updRes.body.contact.designation, 'Managing Director');

  // Delete contact
  await agent
    .delete(`/api/contacts/${contactId}`)
    .set('X-CSRF-Token', csrfToken)
    .expect(200);
});

test('Lead CRUD, notes, conversion tracking, and RBAC enforcement for Sales Rep vs Manager vs Marketing', async () => {
  const manager = await createAuthenticatedAgent({
    name: 'Manager',
    email: 'manager@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.SALES_MANAGER,
  });
  const rep1 = await createAuthenticatedAgent({
    name: 'Rep One',
    email: 'rep1@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.SALES_REPRESENTATIVE,
  });
  const rep2 = await createAuthenticatedAgent({
    name: 'Rep Two',
    email: 'rep2@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.SALES_REPRESENTATIVE,
  });
  const marketer = await createAuthenticatedAgent({
    name: 'Marketer',
    email: 'mm@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.MARKETING_MANAGER,
  });

  const compRes = await manager.agent
    .post('/api/companies')
    .set('X-CSRF-Token', manager.csrfToken)
    .send({
      companyName: 'ABC Jewellery',
      industry: 'Jewellery',
      location: 'Mumbai',
      companySize: 'Medium',
      assignedTo: rep1.user.id,
    })
    .expect(201);
  const companyId = compRes.body.company._id;

  const lead1Res = await manager.agent
    .post('/api/leads')
    .set('X-CSRF-Token', manager.csrfToken)
    .send({
      title: 'ABC Jewellery ERP License',
      companyId,
      assignedTo: rep1.user.id,
      status: 'New',
      estimatedValue: 500000,
    })
    .expect(201);

  const lead2Res = await manager.agent
    .post('/api/leads')
    .set('X-CSRF-Token', manager.csrfToken)
    .send({
      title: 'ABC Jewellery Add-on',
      companyId,
      assignedTo: rep2.user.id,
      status: 'Qualified',
    })
    .expect(201);

  // Sales Manager sees all team leads
  const mgrLeads = await manager.agent.get('/api/leads').expect(200);
  assert.equal(mgrLeads.body.leads.length, 2);

  // Rep1 only sees their assigned lead
  const rep1Leads = await rep1.agent.get('/api/leads').expect(200);
  assert.equal(rep1Leads.body.leads.length, 1);
  assert.equal(rep1Leads.body.leads[0]._id, lead1Res.body.lead._id);

  // Rep1 cannot view or update Rep2's lead
  await rep1.agent.get(`/api/leads/${lead2Res.body.lead._id}`).expect(403);
  await rep1.agent
    .put(`/api/leads/${lead2Res.body.lead._id}`)
    .set('X-CSRF-Token', rep1.csrfToken)
    .send({ status: 'Contacted' })
    .expect(403);

  // Marketing Manager cannot create or modify leads
  await marketer.agent
    .post('/api/leads')
    .set('X-CSRF-Token', marketer.csrfToken)
    .send({ title: 'Blocked', companyId })
    .expect(403);

  // Rep1 updates their lead status to Converted and adds/updates a note
  const noteAdded = await rep1.agent
    .post(`/api/leads/${lead1Res.body.lead._id}/notes`)
    .set('X-CSRF-Token', rep1.csrfToken)
    .send({ text: 'Demo completed with CEO' })
    .expect(201);
  assert.equal(noteAdded.body.lead.notes.length, 1);

  const convertedRes = await rep1.agent
    .put(`/api/leads/${lead1Res.body.lead._id}`)
    .set('X-CSRF-Token', rep1.csrfToken)
    .send({ status: 'Converted' })
    .expect(200);
  assert.equal(convertedRes.body.lead.status, 'Converted');
  assert.ok(convertedRes.body.lead.convertedAt);
});

test('Activity tracking records events, prevents duplicates, detects repeated visits, and updates intent score', async () => {
  const { agent, csrfToken } = await createAuthenticatedAgent({
    name: 'Admin',
    email: 'admin2@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.ADMIN,
  });

  const compRes = await agent
    .post('/api/companies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      companyName: 'ABC Jewellery',
      industry: 'Jewellery',
      location: 'Mumbai',
      country: 'India',
      companySize: 'Medium',
    })
    .expect(201);
  const companyId = compRes.body.company._id;

  const visitorAgent = request.agent(app);
  const csrfRes = await visitorAgent.get('/api/auth/csrf-token').expect(200);
  const visitorCsrf = csrfRes.body.csrfToken;

  const events = [
    [ACTIVITY_TYPES.HOMEPAGE_VISIT, '/demo'],
    [ACTIVITY_TYPES.PRODUCT_VISIT, '/demo/product'],
    [ACTIVITY_TYPES.PRICING_VISIT, '/demo/pricing'],
    [ACTIVITY_TYPES.BROCHURE_DOWNLOAD, '/demo/product'],
    [ACTIVITY_TYPES.CONTACT_SUBMISSION, '/demo/contact'],
  ];

  for (const [eventType, visitedPage] of events) {
    await visitorAgent
      .post('/api/activities')
      .set('X-CSRF-Token', visitorCsrf)
      .send({
        companyId,
        visitorId: 'vis_1',
        sessionId: 'sess_1',
        eventType,
        visitedPage,
        createLead: eventType === ACTIVITY_TYPES.CONTACT_SUBMISSION,
        metadata:
          eventType === ACTIVITY_TYPES.CONTACT_SUBMISSION
            ? { name: 'Rahul Sharma', email: 'rahul@abc.com', message: 'Need ERP quote' }
            : {},
      })
      .expect(201);
  }

  // Duplicate event in same session must be ignored (HTTP 200, duplicate: true, score stays 80)
  const dupRes = await visitorAgent
    .post('/api/activities')
    .set('X-CSRF-Token', visitorCsrf)
    .send({
      companyId,
      visitorId: 'vis_1',
      sessionId: 'sess_1',
      eventType: ACTIVITY_TYPES.PRICING_VISIT,
      visitedPage: '/demo/pricing',
    })
    .expect(200);
  assert.equal(dupRes.body.duplicate, true);
  assert.equal(dupRes.body.companyIntent.intentScore, 80);

  // Verify company details has score=80, High Intent, and 1 auto-created Lead
  const detailsRes = await agent.get(`/api/companies/${companyId}`).expect(200);
  assert.equal(detailsRes.body.company.intentScore, 80);
  assert.equal(detailsRes.body.company.intentClassification, 'High Intent');
  assert.equal(detailsRes.body.leads.length, 1);

  // New session triggers Repeated Website Visits (+10) + Homepage Visit (+5) => 95
  const returnRes = await visitorAgent
    .post('/api/activities')
    .set('X-CSRF-Token', visitorCsrf)
    .send({
      companyId,
      visitorId: 'vis_1',
      sessionId: 'sess_2',
      eventType: ACTIVITY_TYPES.HOMEPAGE_VISIT,
      visitedPage: '/demo',
    })
    .expect(201);
  assert.equal(returnRes.body.repeatedVisitRecorded, true);
  assert.equal(returnRes.body.companyIntent.intentScore, 95);
});

test('Campaign management matching, associations, analytics, and RBAC enforcement', async () => {
  const admin = await createAuthenticatedAgent({
    name: 'Admin',
    email: 'admin3@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.ADMIN,
  });
  const marketer = await createAuthenticatedAgent({
    name: 'Marketing Mgr',
    email: 'mm3@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.MARKETING_MANAGER,
  });
  const rep = await createAuthenticatedAgent({
    name: 'Sales Rep',
    email: 'rep3@marketpulse.local',
    password: 'Password123',
    role: USER_ROLES.SALES_REPRESENTATIVE,
  });

  // Seed two companies with different intent scores
  const compHigh = await admin.agent
    .post('/api/companies')
    .set('X-CSRF-Token', admin.csrfToken)
    .send({
      companyName: 'ABC Jewellery',
      industry: 'Jewellery',
      location: 'Mumbai, India',
      country: 'India',
      companySize: 'Medium',
    })
    .expect(201);
  const compLow = await admin.agent
    .post('/api/companies')
    .set('X-CSRF-Token', admin.csrfToken)
    .send({
      companyName: 'Small Gems',
      industry: 'Jewellery',
      location: 'Jaipur, India',
      country: 'India',
      companySize: 'Small',
    })
    .expect(201);

  // Record activities on compHigh so score reaches 65 (>= 60)
  const v = request.agent(app);
  const csrf = (await v.get('/api/auth/csrf-token').expect(200)).body.csrfToken;
  for (const [eventType, visitedPage] of [
    [ACTIVITY_TYPES.PRODUCT_VISIT, '/demo/product'],
    [ACTIVITY_TYPES.PRICING_VISIT, '/demo/pricing'],
    [ACTIVITY_TYPES.BROCHURE_DOWNLOAD, '/demo/product'],
    [ACTIVITY_TYPES.CONTACT_SUBMISSION, '/demo/contact'],
  ]) {
    await v
      .post('/api/activities')
      .set('X-CSRF-Token', csrf)
      .send({
        companyId: compHigh.body.company._id,
        sessionId: 'camp_sess_1',
        eventType,
        visitedPage,
        createLead: eventType === ACTIVITY_TYPES.CONTACT_SUBMISSION,
      })
      .expect(201);
  }

  // Add contact & converted lead for compHigh
  await admin.agent
    .post('/api/contacts')
    .set('X-CSRF-Token', admin.csrfToken)
    .send({
      firstName: 'Amit',
      lastName: 'Verma',
      email: 'amit@abcjewellery.com',
      companyId: compHigh.body.company._id,
    })
    .expect(201);

  const leadsRes = await admin.agent
    .get(`/api/leads?companyId=${compHigh.body.company._id}`)
    .expect(200);
  await admin.agent
    .put(`/api/leads/${leadsRes.body.leads[0]._id}`)
    .set('X-CSRF-Token', admin.csrfToken)
    .send({ status: 'Converted' })
    .expect(200);

  // Sales rep cannot create campaign (403)
  await rep.agent
    .post('/api/campaigns')
    .set('X-CSRF-Token', rep.csrfToken)
    .send({
      campaignName: 'Unauthorized',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    })
    .expect(403);

  // Marketing manager matches target companies
  const matchRes = await marketer.agent
    .get('/api/campaigns/match-companies?targetIndustry=Jewellery&targetLocation=India&minimumIntentScore=60&targetCompanySizes=Medium,Large')
    .expect(200);
  assert.equal(matchRes.body.companies.length, 1);
  assert.equal(matchRes.body.companies[0]._id, compHigh.body.company._id);
  assert.notEqual(matchRes.body.companies[0]._id, compLow.body.company._id);

  // Create campaign with autoSelectMatching
  const campRes = await marketer.agent
    .post('/api/campaigns')
    .set('X-CSRF-Token', marketer.csrfToken)
    .send({
      campaignName: 'Jewellery ERP India Q1',
      description: 'Target high-intent jewellery businesses in India',
      targetIndustry: 'Jewellery',
      targetLocation: 'India',
      targetCompanySizes: ['Medium', 'Large'],
      minimumIntentScore: 60,
      startDate: '2026-12-01',
      endDate: '2027-01-31',
      status: 'Active',
      autoSelectMatching: true,
    })
    .expect(201);

  assert.equal(campRes.body.analytics.totalTargetedCompanies, 1);
  assert.equal(campRes.body.analytics.totalContactsTargeted, 1);
  assert.equal(campRes.body.analytics.totalEnquiries, 1);
  assert.equal(campRes.body.analytics.convertedLeads, 1);
  assert.equal(campRes.body.analytics.conversionRate, 100);
});

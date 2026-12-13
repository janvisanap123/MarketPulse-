process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { setupInMemoryModels } = require('./helpers/inMemoryDb');
setupInMemoryModels();

const app = require('../app');
const User = require('../models/User');
const { ROLES } = require('../utils/constants');

const tokens = {};
const ids = {};

test.before(async () => {
  const accounts = [
    ['admin', 'rbac.admin@marketpulse.test', ROLES.ADMIN],
    ['sm', 'rbac.sm@marketpulse.test', ROLES.SALES_MANAGER],
    ['rep1', 'rbac.rep1@marketpulse.test', ROLES.SALES_REP],
    ['rep2', 'rbac.rep2@marketpulse.test', ROLES.SALES_REP],
    ['mm', 'rbac.mm@marketpulse.test', ROLES.MARKETING_MANAGER],
  ];

  for (const [key, email, role] of accounts) {
    const user = await User.create({
      name: `RBAC ${key}`,
      email,
      password: 'Password123!',
      role,
    });
    ids[key] = String(user._id);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'Password123!' });
    assert.equal(res.status, 200);
    tokens[key] = res.body.token;
  }

  const c1 = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${tokens.admin}`)
    .send({
      name: 'Rep1 Assigned Gems',
      industry: 'Bridal Gold Manufacturing',
      location: 'Mumbai',
      assignedTo: ids.rep1,
    });
  ids.companyAssigned = c1.body.data.company._id;

  const c2 = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${tokens.admin}`)
    .send({
      name: 'Rep2 Unassigned Gems',
      industry: 'Diamond & Studded Retail',
      location: 'Jaipur',
      assignedTo: ids.rep2,
    });
  ids.companyOther = c2.body.data.company._id;

  const l1 = await request(app)
    .post('/api/leads')
    .set('Authorization', `Bearer ${tokens.sm}`)
    .send({
      title: 'Lead For Rep2',
      company: ids.companyOther,
      assignedTo: ids.rep2,
    });
  ids.leadOther = l1.body.data.lead._id;
});

test('RBAC Matrix: Admin full governance & user management', async () => {
  const listUsers = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${tokens.admin}`);
  assert.equal(listUsers.status, 200);
  assert.ok(listUsers.body.data.users.length >= 5);

  const dash = await request(app)
    .get('/api/analytics/dashboard')
    .set('Authorization', `Bearer ${tokens.admin}`);
  assert.equal(dash.status, 200);
  assert.equal(dash.body.data.scope, 'organization');
});

test('RBAC Matrix: Sales Manager permissions and boundaries', async () => {
  const listReps = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${tokens.sm}`);
  assert.equal(listReps.status, 200);
  assert.ok(listReps.body.data.users.every((u) => u.role === ROLES.SALES_REP));

  const createUserDenied = await request(app)
    .post('/api/users')
    .set('Authorization', `Bearer ${tokens.sm}`)
    .send({ name: 'X', email: 'x@test.com', password: 'Password123!' });
  assert.equal(createUserDenied.status, 403);

  const createCampDenied = await request(app)
    .post('/api/campaigns')
    .set('Authorization', `Bearer ${tokens.sm}`)
    .send({ name: 'Denied Campaign' });
  assert.equal(createCampDenied.status, 403);

  const previewOk = await request(app)
    .get('/api/campaigns/audience/preview')
    .set('Authorization', `Bearer ${tokens.sm}`);
  assert.equal(previewOk.status, 200);
});

test('RBAC Matrix: Sales Representative isolation across companies, contacts, leads, tasks & campaigns', async () => {
  const usersDenied = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${tokens.rep1}`);
  assert.equal(usersDenied.status, 403);

  const companyCreateDenied = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${tokens.rep1}`)
    .send({ name: 'Nope', industry: 'Bullion', location: 'Delhi' });
  assert.equal(companyCreateDenied.status, 403);

  const ownCompanyOk = await request(app)
    .get(`/api/companies/${ids.companyAssigned}`)
    .set('Authorization', `Bearer ${tokens.rep1}`);
  assert.equal(ownCompanyOk.status, 200);

  const otherCompanyDenied = await request(app)
    .get(`/api/companies/${ids.companyOther}`)
    .set('Authorization', `Bearer ${tokens.rep1}`);
  assert.equal(otherCompanyDenied.status, 403);

  const otherContactDenied = await request(app)
    .post('/api/contacts')
    .set('Authorization', `Bearer ${tokens.rep1}`)
    .send({
      company: ids.companyOther,
      firstName: 'A',
      lastName: 'B',
      email: 'ab@other.test',
    });
  assert.equal(otherContactDenied.status, 403);

  const otherLeadDenied = await request(app)
    .get(`/api/leads/${ids.leadOther}`)
    .set('Authorization', `Bearer ${tokens.rep1}`);
  assert.equal(otherLeadDenied.status, 403);

  const campCreateDenied = await request(app)
    .post('/api/campaigns')
    .set('Authorization', `Bearer ${tokens.rep1}`)
    .send({ name: 'Blocked Rep Campaign' });
  assert.equal(campCreateDenied.status, 403);

  const dashScoped = await request(app)
    .get('/api/analytics/dashboard')
    .set('Authorization', `Bearer ${tokens.rep1}`);
  assert.equal(dashScoped.status, 200);
  assert.equal(dashScoped.body.data.scope, 'assigned_to_user');
});

test('RBAC Matrix: Marketing Manager campaign ownership vs restricted CRM entities', async () => {
  const usersDenied = await request(app)
    .get('/api/users')
    .set('Authorization', `Bearer ${tokens.mm}`);
  assert.equal(usersDenied.status, 403);

  const leadsDenied = await request(app)
    .get('/api/leads')
    .set('Authorization', `Bearer ${tokens.mm}`);
  assert.equal(leadsDenied.status, 403);

  const tasksDenied = await request(app)
    .get('/api/tasks')
    .set('Authorization', `Bearer ${tokens.mm}`);
  assert.equal(tasksDenied.status, 403);

  const contactCreateDenied = await request(app)
    .post('/api/contacts')
    .set('Authorization', `Bearer ${tokens.mm}`)
    .send({
      company: ids.companyAssigned,
      firstName: 'M',
      lastName: 'M',
      email: 'mm@denied.test',
    });
  assert.equal(contactCreateDenied.status, 403);

  const companiesReadOk = await request(app)
    .get('/api/companies')
    .set('Authorization', `Bearer ${tokens.mm}`);
  assert.equal(companiesReadOk.status, 200);

  const campCreateOk = await request(app)
    .post('/api/campaigns')
    .set('Authorization', `Bearer ${tokens.mm}`)
    .send({ name: 'MM Gold Summit Campaign', status: 'Active' });
  assert.equal(campCreateOk.status, 201);

  const dashOk = await request(app)
    .get('/api/analytics/dashboard')
    .set('Authorization', `Bearer ${tokens.mm}`);
  assert.equal(dashOk.status, 200);
  assert.equal(dashOk.body.data.scope, 'organization');
});

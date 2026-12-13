process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const { setupInMemoryModels } = require('./helpers/inMemoryDb');
const stores = setupInMemoryModels();

const app = require('../app');
const User = require('../models/User');
const { env } = require('../config/env');
const { ROLES } = require('../utils/constants');
const { extractSocketToken } = require('../services/socketService');

let adminToken;
let salesManagerToken;
let salesRepToken;
let marketingManagerToken;
let salesRepId;
let salesRep2Id;
let companyId;
let assignedCompanyId;
let contactId;
let leadId;
let campaignId;
let campaignAccountId;
let taskId;
let adminNotificationId;

test.before(async () => {
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@marketpulse.test',
    password: 'Password123!',
    role: ROLES.ADMIN,
  });
  const sm = await User.create({
    name: 'Sales Manager',
    email: 'sm@marketpulse.test',
    password: 'Password123!',
    role: ROLES.SALES_MANAGER,
  });
  const rep = await User.create({
    name: 'Sales Rep One',
    email: 'rep1@marketpulse.test',
    password: 'Password123!',
    role: ROLES.SALES_REP,
  });
  const rep2 = await User.create({
    name: 'Sales Rep Two',
    email: 'rep2@marketpulse.test',
    password: 'Password123!',
    role: ROLES.SALES_REP,
  });
  const mm = await User.create({
    name: 'Marketing Manager',
    email: 'mm@marketpulse.test',
    password: 'Password123!',
    role: ROLES.MARKETING_MANAGER,
  });

  salesRepId = String(rep._id);
  salesRep2Id = String(rep2._id);

  const loginAs = async (email) => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'Password123!' });
    assert.equal(res.status, 200);
    return res.body.token;
  };

  adminToken = await loginAs(admin.email);
  salesManagerToken = await loginAs(sm.email);
  salesRepToken = await loginAs(rep.email);
  marketingManagerToken = await loginAs(mm.email);
});

test('Health check endpoint responds with status ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'MarketPulse API');
});

test('Authentication: registration, duplicate email, invalid login, protected route & logout revocation', async () => {
  const invalidReg = await request(app).post('/api/auth/register').send({
    name: 'Test',
    email: 'not-an-email',
    password: 'short',
  });
  assert.equal(invalidReg.status, 400);

  const reg = await request(app).post('/api/auth/register').send({
    name: 'New Rep',
    email: 'newrep@marketpulse.test',
    password: 'Password123!',
    role: 'admin',
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.data.user.role, ROLES.SALES_REP);
  assert.equal(reg.body.data.user.password, undefined);

  const dup = await request(app).post('/api/auth/register').send({
    name: 'Duplicate',
    email: 'newrep@marketpulse.test',
    password: 'Password123!',
  });
  assert.equal(dup.status, 409);

  const badLogin = await request(app).post('/api/auth/login').send({
    email: 'newrep@marketpulse.test',
    password: 'WrongPassword!',
  });
  assert.equal(badLogin.status, 401);

  const unauth = await request(app).get('/api/companies');
  assert.equal(unauth.status, 401);

  const expiredToken = jwt.sign(
    { sub: String(reg.body.data.user._id), role: ROLES.SALES_REP, tokenVersion: 0 },
    env.jwtSecret,
    { expiresIn: -10 }
  );
  const expiredRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${expiredToken}`);
  assert.equal(expiredRes.status, 401);

  const logoutRes = await request(app)
    .post('/api/auth/logout')
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.equal(logoutRes.status, 200);

  const reusedAfterLogout = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.equal(reusedAfterLogout.status, 401);
});

test('Companies & Contacts: RBAC, CRUD, search, invalid IDs, and Sales Rep isolation', async () => {
  const repCreateDenied = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${salesRepToken}`)
    .send({
      name: 'Unauthorized Jewels',
      industry: 'Bridal Gold Manufacturing',
      location: 'Surat',
    });
  assert.equal(repCreateDenied.status, 403);

  const createUnassigned = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${salesManagerToken}`)
    .send({
      name: 'Zaveri Heritage Jewellers',
      domain: 'zaveriheritage.com',
      industry: 'Luxury Heritage Showroom Chain',
      location: 'Mumbai',
      size: '51-200',
      annualRevenue: 120000000,
      assignedTo: salesRep2Id,
    });
  assert.equal(createUnassigned.status, 201);
  companyId = createUnassigned.body.data.company._id;

  const createAssigned = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Mehta Bullion & Polki Exports',
      domain: 'mehtapolki.in',
      industry: 'Export Polki & Kundan Studio',
      location: 'Jaipur',
      size: '11-50',
      annualRevenue: 45000000,
      assignedTo: salesRepId,
    });
  assert.equal(createAssigned.status, 201);
  assignedCompanyId = createAssigned.body.data.company._id;

  const repList = await request(app)
    .get('/api/companies')
    .set('Authorization', `Bearer ${salesRepToken}`);
  assert.equal(repList.status, 200);
  assert.equal(repList.body.data.companies.length, 1);
  assert.equal(repList.body.data.companies[0]._id, assignedCompanyId);

  const repForbiddenView = await request(app)
    .get(`/api/companies/${companyId}`)
    .set('Authorization', `Bearer ${salesRepToken}`);
  assert.equal(repForbiddenView.status, 403);

  const invalidIdRes = await request(app)
    .get('/api/companies/not-a-valid-objectid')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(invalidIdRes.status, 400);

  const invalidCompanyContact = await request(app)
    .post('/api/contacts')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      company: '507f1f77bcf86cd799439011',
      firstName: 'Karan',
      lastName: 'Seth',
      email: 'karan@missing.com',
    });
  assert.equal(invalidCompanyContact.status, 404);

  const contactRes = await request(app)
    .post('/api/contacts')
    .set('Authorization', `Bearer ${salesRepToken}`)
    .send({
      company: assignedCompanyId,
      firstName: 'Ananya',
      lastName: 'Mehta',
      email: 'ananya@mehtapolki.in',
      designation: 'Director',
      isPrimary: true,
    });
  assert.equal(contactRes.status, 201);
  contactId = contactRes.body.data.contact._id;
});

test('Activities & Intent Scoring: tracks events, prevents duplicates, caps at 100 & fires High Intent alert', async () => {
  const sendTrack = (sessionId, eventType) =>
    request(app).post('/api/activities/track').send({
      companyId: assignedCompanyId,
      sessionId,
      eventType,
      pageUrl: `/demo/${eventType}`,
    });

  const e1 = await sendTrack('sess-1', 'homepage_visit'); // +5 => 5
  assert.equal(e1.status, 201);
  assert.equal(e1.body.data.company.intentScore, 5);

  const dup = await sendTrack('sess-1', 'homepage_visit'); // duplicate in same session => 5
  assert.equal(dup.status, 200);
  assert.equal(dup.body.data.duplicate, true);
  assert.equal(dup.body.data.company.intentScore, 5);

  await sendTrack('sess-1', 'product_page_visit'); // +10 => 15
  await sendTrack('sess-1', 'pricing_page_visit'); // +20 => 35
  await sendTrack('sess-1', 'brochure_download'); // +15 => 50 (Medium)
  const medCheck = await sendTrack('sess-1', 'repeated_visit'); // +10 => 60 (Medium)
  assert.equal(medCheck.body.data.company.intentLevel, 'Medium');

  const highHit = await sendTrack('sess-1', 'contact_form_submission'); // +30 => 90 (High)
  assert.equal(highHit.body.data.company.intentScore, 90);
  assert.equal(highHit.body.data.company.intentLevel, 'High');

  // Push above 100 in a new session to prove normalization cap at 100
  const capHit = await sendTrack('sess-2', 'pricing_page_visit'); // +20 => capped at 100
  assert.equal(capHit.body.data.company.intentScore, 100);
  assert.equal(capHit.body.data.company.intentLevel, 'High');

  const invalidEvent = await sendTrack('sess-2', 'hack_score');
  assert.equal(invalidEvent.status, 400);

  const brochureRes = await request(app).get('/api/activities/brochure');
  assert.equal(brochureRes.status, 200);
  assert.match(brochureRes.text, /AURUM ERP/);

  assert.ok(stores.Notification.some((n) => n.type === 'high_intent_company'));
  assert.ok(stores.Notification.some((n) => n.type === 'contact_inquiry'));
  adminNotificationId = String(stores.Notification[0]._id);
});

test('Leads & Campaigns: CRUD, assignment notification, conversion, audience preview & accounts', async () => {
  const leadRes = await request(app)
    .post('/api/leads')
    .set('Authorization', `Bearer ${salesManagerToken}`)
    .send({
      title: 'Mehta Polki Full Suite ERP Rollout',
      company: assignedCompanyId,
      contact: contactId,
      assignedTo: salesRepId,
      estimatedValue: 950000,
    });
  assert.equal(leadRes.status, 201);
  leadId = leadRes.body.data.lead._id;

  const noteRes = await request(app)
    .post(`/api/leads/${leadId}/notes`)
    .set('Authorization', `Bearer ${salesRepToken}`)
    .send({ text: 'Confirmed HUID & karigar casting scope with director.' });
  assert.equal(noteRes.status, 201);
  assert.equal(noteRes.body.data.lead.notes.length, 1);

  const convertRes = await request(app)
    .patch(`/api/leads/${leadId}`)
    .set('Authorization', `Bearer ${salesRepToken}`)
    .send({ stage: 'Converted' });
  assert.equal(convertRes.status, 200);
  assert.ok(convertRes.body.data.lead.convertedAt);

  const mmLeadDenied = await request(app)
    .get('/api/leads')
    .set('Authorization', `Bearer ${marketingManagerToken}`);
  assert.equal(mmLeadDenied.status, 403);

  const campRes = await request(app)
    .post('/api/campaigns')
    .set('Authorization', `Bearer ${marketingManagerToken}`)
    .send({
      name: 'High-Intent Bridal & Polki Campaign',
      status: 'Active',
      budget: 250000,
      targetAudience: { intentLevel: 'High', minIntentScore: 70 },
    });
  assert.equal(campRes.status, 201);
  campaignId = campRes.body.data.campaign._id;

  const previewRes = await request(app)
    .get('/api/campaigns/audience/preview?intentLevel=High&minIntentScore=70')
    .set('Authorization', `Bearer ${marketingManagerToken}`);
  assert.equal(previewRes.status, 200);
  assert.equal(previewRes.body.data.companies.length, 1);

  const addAccRes = await request(app)
    .post(`/api/campaigns/${campaignId}/accounts`)
    .set('Authorization', `Bearer ${marketingManagerToken}`)
    .send({ companyIds: [assignedCompanyId] });
  assert.equal(addAccRes.status, 200);
  campaignAccountId = addAccRes.body.data.accounts[0]._id;

  const engageRes = await request(app)
    .patch(`/api/campaigns/${campaignId}/accounts/${campaignAccountId}`)
    .set('Authorization', `Bearer ${marketingManagerToken}`)
    .send({ engagementStatus: 'converted' });
  assert.equal(engageRes.status, 200);
  assert.equal(engageRes.body.data.performance.convertedCount, 1);
});

test('Analytics, Tasks (Overdue Detection), Notifications Privacy & Socket Auth Token Extraction', async () => {
  const analyticsRes = await request(app)
    .get('/api/analytics/dashboard')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.data.metrics.totalCompanies, 2);
  assert.equal(analyticsRes.body.data.metrics.highIntentAccounts, 1);
  assert.equal(analyticsRes.body.data.metrics.conversionRate, 100);
  assert.equal(analyticsRes.body.data.charts.intentDistribution.length, 3);
  assert.equal(analyticsRes.body.data.charts.leadsByStage.length, 7);

  const pastDue = new Date(Date.now() - 86400000).toISOString();
  const taskCreate = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${salesManagerToken}`)
    .send({
      title: 'Send finalized ERP contract',
      assignedTo: salesRepId,
      company: assignedCompanyId,
      lead: leadId,
      dueDate: pastDue,
      priority: 'High',
    });
  assert.equal(taskCreate.status, 201);
  assert.equal(taskCreate.body.data.task.status, 'Overdue');
  taskId = taskCreate.body.data.task._id;

  const taskDone = await request(app)
    .patch(`/api/tasks/${taskId}`)
    .set('Authorization', `Bearer ${salesRepToken}`)
    .send({ status: 'Completed' });
  assert.equal(taskDone.status, 200);
  assert.equal(taskDone.body.data.task.status, 'Completed');

  const otherUserNotif = await request(app)
    .patch(`/api/notifications/${adminNotificationId}/read`)
    .set('Authorization', `Bearer ${salesRepToken}`);
  assert.equal(otherUserNotif.status, 403);

  const extractedCookie = extractSocketToken({
    handshake: { headers: { cookie: `mp_token=${adminToken}; mp_csrf=abc` }, auth: {} },
  });
  assert.equal(extractedCookie, adminToken);
});

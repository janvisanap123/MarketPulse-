process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const request = require('supertest');

const { setupInMemoryModels } = require('./helpers/inMemoryDb');
setupInMemoryModels();

const app = require('../app');
const User = require('../models/User');
const { ROLES } = require('../utils/constants');
const { initSocket } = require('../services/socketService');

const parseEioJson = (text) => {
  const idx = text.indexOf('{');
  return JSON.parse(text.slice(idx));
};

test('Middleware & End-to-End Verification: CSRF protection, Multer upload, User RBAC, Pagination & Real Socket.IO Handshake', async (t) => {
  const admin = await User.create({
    name: 'Root Admin',
    email: 'rootadmin@marketpulse.test',
    password: 'Password123!',
    role: ROLES.ADMIN,
  });

  const rep = await User.create({
    name: 'Rep Alpha',
    email: 'repalpha@marketpulse.test',
    password: 'Password123!',
    role: ROLES.SALES_REP,
  });

  // 1. Cookie login + CSRF protection enforcement
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: admin.email, password: 'Password123!' });
  assert.equal(loginRes.status, 200);
  const adminToken = loginRes.body.token;
  const csrfToken = loginRes.body.csrfToken;
  const setCookies = loginRes.headers['set-cookie'] || [];
  const cookieHeader = setCookies.map((c) => c.split(';')[0]).join('; ');

  const blockedWithoutCsrf = await request(app)
    .post('/api/companies')
    .set('Cookie', cookieHeader)
    .send({
      name: 'CSRF Blocked Jewels',
      industry: 'Bridal Gold Manufacturing',
      location: 'Mumbai',
    });
  assert.equal(blockedWithoutCsrf.status, 403);

  const allowedWithCsrf = await request(app)
    .post('/api/companies')
    .set('Cookie', cookieHeader)
    .set('x-csrf-token', csrfToken)
    .send({
      name: 'Aurum Gold Palace',
      domain: 'aurumpalace.in',
      industry: 'Bridal Gold Manufacturing',
      location: 'Surat',
      size: '51-200',
      annualRevenue: 80000000,
    });
  assert.equal(allowedWithCsrf.status, 201);

  // 2. Public Demo Companies endpoint returns safe non-sensitive summary
  const demoList = await request(app).get('/api/activities/demo-companies');
  assert.equal(demoList.status, 200);
  assert.equal(demoList.body.data.companies.length, 1);
  assert.equal(demoList.body.data.companies[0].intentScore, undefined);

  // 3. Admin Users RBAC (create user, forbid Sales Rep)
  const repLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: rep.email, password: 'Password123!' });
  const repToken = repLogin.body.token;

  const repCreateUserDenied = await request(app)
    .post('/api/users')
    .set('Authorization', `Bearer ${repToken}`)
    .send({
      name: 'Blocked User',
      email: 'blocked@marketpulse.test',
      password: 'Password123!',
      role: ROLES.ADMIN,
    });
  assert.equal(repCreateUserDenied.status, 403);

  const adminCreateMM = await request(app)
    .post('/api/users')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Created Manager',
      email: 'created.mm@marketpulse.test',
      password: 'Password123!',
      role: ROLES.MARKETING_MANAGER,
    });
  assert.equal(adminCreateMM.status, 201);
  assert.equal(adminCreateMM.body.data.user.role, ROLES.MARKETING_MANAGER);

  // 4. Multer file validation (reject unsupported extension/mime)
  const badUpload = await request(app)
    .post('/api/activities/brochure')
    .set('Authorization', `Bearer ${adminToken}`)
    .attach('brochure', Buffer.from('console.log(1)'), {
      filename: 'script.js',
      contentType: 'application/javascript',
    });
  assert.equal(badUpload.status, 400);

  // 5. Real HTTP server + Socket.IO Engine.IO v4 handshake & real-time notification emission
  const httpServer = http.createServer(app);
  const io = initSocket(httpServer);
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));

  t.after(async () => {
    await new Promise((resolve) => io.close(resolve));
    httpServer.close();
  });

  // Unauthenticated Socket.IO connect must be rejected by io.use()
  const unauthOpen = await request(httpServer).get('/socket.io/?EIO=4&transport=polling');
  assert.equal(unauthOpen.status, 200);
  const { sid: unauthSid } = parseEioJson(unauthOpen.text);
  await request(httpServer)
    .post(`/socket.io/?EIO=4&transport=polling&sid=${unauthSid}`)
    .set('Content-Type', 'text/plain')
    .send('40');
  const unauthPoll = await request(httpServer).get(
    `/socket.io/?EIO=4&transport=polling&sid=${unauthSid}`
  );
  assert.match(unauthPoll.text, /Unauthorized/);

  // Authenticated Socket.IO connect succeeds and receives notification:new
  const authOpen = await request(httpServer)
    .get('/socket.io/?EIO=4&transport=polling')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(authOpen.status, 200);
  const { sid: authSid } = parseEioJson(authOpen.text);

  await request(httpServer)
    .post(`/socket.io/?EIO=4&transport=polling&sid=${authSid}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .set('Content-Type', 'text/plain')
    .send('40');

  const connectPoll = await request(httpServer)
    .get(`/socket.io/?EIO=4&transport=polling&sid=${authSid}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.match(connectPoll.text, /socket:connected/);

  const companyId = allowedWithCsrf.body.data.company._id;
  const trackRes = await request(app).post('/api/activities/track').send({
    companyId,
    sessionId: 'socket-e2e-session',
    eventType: 'contact_form_submission',
    pageUrl: '/demo/contact',
  });
  assert.equal(trackRes.status, 201);

  const notifPoll = await request(httpServer)
    .get(`/socket.io/?EIO=4&transport=polling&sid=${authSid}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.match(notifPoll.text, /notification:new/);
  assert.match(notifPoll.text, /contact_inquiry/);
});

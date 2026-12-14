const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/authsecure_test';
process.env.JWT_SECRET =
  process.env.JWT_SECRET ||
  'test_jwt_secret_for_automated_verification_at_least_64_chars_long_12345';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.BCRYPT_SALT_ROUNDS = '12';

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const app = require('../app');

let server;
let baseUrl;

function extractCookies(setCookieHeaders) {
  const cookies = {};
  for (const header of setCookieHeaders || []) {
    const [pair] = header.split(';');
    const eqIndex = pair.indexOf('=');
    if (eqIndex > 0) {
      const name = pair.slice(0, eqIndex).trim();
      const value = pair.slice(eqIndex + 1).trim();
      cookies[name] = value;
    }
  }
  return cookies;
}

function buildCookieHeader(cookieMap) {
  return Object.entries(cookieMap)
    .filter(([, val]) => val !== '')
    .map(([key, val]) => `${key}=${val}`)
    .join('; ');
}

describe('AuthSecure API & Security Integration Tests', () => {
  const testUser = {
    name: 'Nitin Kumar',
    email: 'Nitin.Test@Example.COM',
    password: 'StrongPassword#2026',
    confirmPassword: 'StrongPassword#2026',
  };

  let userCookies = {};
  let adminCookies = {};

  before(async () => {
    await connectDB(process.env.MONGODB_URI);
    await User.deleteMany({});

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await User.deleteMany({});
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  it('TC-24a: GET /api/health returns 200 when connected to MongoDB', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.database, 'connected');
  });

  it('TC-02: Registration with missing fields returns 400', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: '', password: '' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(body.errors.name);
    assert.ok(body.errors.email);
    assert.ok(body.errors.password);
  });

  it('TC-03: Registration with invalid email returns 400', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'not-an-email',
        password: 'StrongPassword#2026',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.ok(body.errors.email);
  });

  it('TC-04: Registration with weak password returns 400', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'weak@example.com',
        password: 'password123',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.ok(body.errors.password);
  });

  it('TC-01 & TC-21: Successful registration normalizes email, returns 201, and ignores admin role attempt', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...testUser,
        role: 'admin', // Privilege escalation attempt
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.user.email, 'nitin.test@example.com');
    assert.equal(body.user.role, 'user');
    assert.equal(body.user.password, undefined);
  });

  it('TC-05: Duplicate email registration returns 409', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });
    const body = await res.json();
    assert.equal(res.status, 409);
    assert.equal(body.code, 'DUPLICATE_EMAIL');
  });

  it('TC-06: Password is stored in MongoDB as a bcrypt hash and hidden from normal queries', async () => {
    const defaultQueryUser = await User.findOne({ email: 'nitin.test@example.com' });
    assert.equal(defaultQueryUser.password, undefined);

    const userWithPass = await User.findOne({ email: 'nitin.test@example.com' }).select(
      '+password'
    );
    assert.ok(userWithPass.password.startsWith('$2b$12$') || userWithPass.password.startsWith('$2a$12$'));
    assert.notEqual(userWithPass.password, testUser.password);
    const matches = await bcrypt.compare(testUser.password, userWithPass.password);
    assert.equal(matches, true);
  });

  it('TC-08: Login with incorrect password returns 401 generic error', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nitin.test@example.com',
        password: 'WrongPassword#999',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.message, 'Invalid email or password.');
  });

  it('TC-09: Login with unregistered email returns identical 401 generic error', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: 'StrongPassword#2026',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.message, 'Invalid email or password.');
  });

  it('TC-25a: NoSQL operator injection login payload is safely rejected', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: { $gt: '' },
        password: { $ne: '' },
      }),
    });
    assert.equal(res.status, 400);
  });

  it('TC-07 & TC-10: Successful login issues HttpOnly JWT cookie and CSRF cookie', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.user.lastLogin);
    assert.equal(body.user.password, undefined);

    const setCookies = res.headers.getSetCookie();
    const authCookieHeader = setCookies.find((c) => c.startsWith('auth_token='));
    assert.ok(authCookieHeader);
    assert.match(authCookieHeader, /HttpOnly/i);
    assert.match(authCookieHeader, /SameSite=Lax/i);

    userCookies = extractCookies(setCookies);
    assert.ok(userCookies.auth_token);
    assert.ok(userCookies.csrf_token);

    const decoded = jwt.verify(userCookies.auth_token, process.env.JWT_SECRET);
    assert.equal(decoded.sub, body.user.id);
    assert.equal(decoded.role, 'user');
  });

  it('TC-11 & TC-15: Protected /api/dashboard and /api/auth/me succeed with valid JWT cookie', async () => {
    const dashRes = await fetch(`${baseUrl}/dashboard`, {
      headers: { Cookie: buildCookieHeader(userCookies) },
    });
    const dashBody = await dashRes.json();
    assert.equal(dashRes.status, 200);
    assert.equal(dashBody.authenticationStatus, 'Authenticated');
    assert.equal(dashBody.user.email, 'nitin.test@example.com');
    assert.equal(dashBody.user.password, undefined);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: buildCookieHeader(userCookies) },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.user.name, 'Nitin Kumar');
  });

  it('TC-12: Protected /api/dashboard rejects request without JWT (401)', async () => {
    const res = await fetch(`${baseUrl}/dashboard`);
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.code, 'NO_TOKEN');
  });

  it('TC-13: Protected /api/dashboard rejects tampered/invalid JWT (401)', async () => {
    const res = await fetch(`${baseUrl}/dashboard`, {
      headers: { Cookie: 'auth_token=invalid.jwt.signature' },
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.code, 'INVALID_TOKEN');
  });

  it('TC-14: Protected /api/dashboard rejects expired JWT (401 TOKEN_EXPIRED)', async () => {
    const expiredToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011', role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const res = await fetch(`${baseUrl}/dashboard`, {
      headers: { Cookie: `auth_token=${expiredToken}` },
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.code, 'TOKEN_EXPIRED');
  });

  it('TC-19: Normal user is denied access to GET /api/admin/users (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/admin/users`, {
      headers: { Cookie: buildCookieHeader(userCookies) },
    });
    const body = await res.json();
    assert.equal(res.status, 403);
    assert.equal(body.code, 'FORBIDDEN');
  });

  it('TC-20: Admin user is granted access to GET /api/admin/users without password hashes', async () => {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('AdminSecure#2026', salt);
    await User.create({
      name: 'Admin User',
      email: 'admin.test@example.com',
      password: hashedPassword,
      role: 'admin',
    });

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin.test@example.com',
        password: 'AdminSecure#2026',
      }),
    });
    adminCookies = extractCookies(loginRes.headers.getSetCookie());

    const adminRes = await fetch(`${baseUrl}/admin/users`, {
      headers: { Cookie: buildCookieHeader(adminCookies) },
    });
    const adminBody = await adminRes.json();
    assert.equal(adminRes.status, 200);
    assert.equal(adminBody.success, true);
    assert.ok(adminBody.users.length >= 2);
    for (const u of adminBody.users) {
      assert.equal(u.password, undefined);
      assert.ok(u.email);
      assert.ok(u.role);
    }
  });

  it('TC-25b: Cross-origin POST and CSRF-missing logout are blocked with 403', async () => {
    const evilOriginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
    });
    assert.equal(evilOriginRes.status, 403);

    const missingCsrfLogout = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: buildCookieHeader(userCookies),
      },
    });
    const csrfBody = await missingCsrfLogout.json();
    assert.equal(missingCsrfLogout.status, 403);
    assert.equal(csrfBody.code, 'CSRF_INVALID');
  });

  it('TC-17 & TC-18: Valid CSRF logout clears cookie and subsequent dashboard access returns 401', async () => {
    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: buildCookieHeader(userCookies),
        'X-CSRF-Token': userCookies.csrf_token,
      },
    });
    const logoutBody = await logoutRes.json();
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutBody.success, true);

    const clearedCookies = extractCookies(logoutRes.headers.getSetCookie());
    assert.equal(clearedCookies.auth_token, '');

    const afterLogoutRes = await fetch(`${baseUrl}/dashboard`, {
      headers: { Cookie: 'auth_token=' },
    });
    assert.equal(afterLogoutRes.status, 401);
  });

  it('TC-24b: GET /api/health returns 503 when MongoDB is disconnected', async () => {
    await User.deleteMany({});
    await disconnectDB();
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.database, 'disconnected');
  });
});

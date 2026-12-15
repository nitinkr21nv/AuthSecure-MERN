const crypto = require('crypto');
const env = require('../config/env');
const { AUTH_COOKIE_NAME } = require('../utils/jwt');

const CSRF_COOKIE_NAME = 'csrf_token';
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function getCsrfCookieOptions() {
  return {
    httpOnly: false, // Readable by same-origin client JS for double-submit header
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}

function issueCsrfToken(res) {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
  return token;
}

function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Protects state-changing endpoints against Cross-Site Request Forgery (CSRF):
 * 1. Rejects requests with a disallowed Origin header.
 * 2. Requires a matching double-submit CSRF cookie + X-CSRF-Token header
 *    for cookie-authenticated state-changing requests.
 */
function csrfProtection(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get('Origin');
  if (origin && !env.ALLOWED_ORIGINS.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request rejected.',
      code: 'ORIGIN_MISMATCH',
    });
  }

  const hasAuthCookie = Boolean(req.cookies?.[AUTH_COOKIE_NAME]);
  if (hasAuthCookie) {
    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
    const headerToken = req.get('X-CSRF-Token');

    if (!cookieToken || !headerToken || !safeCompare(cookieToken, headerToken)) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or missing CSRF token.',
        code: 'CSRF_INVALID',
      });
    }
  }

  return next();
}

module.exports = {
  CSRF_COOKIE_NAME,
  issueCsrfToken,
  csrfProtection,
};

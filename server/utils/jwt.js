const jwt = require('jsonwebtoken');
const env = require('../config/env');

const AUTH_COOKIE_NAME = 'auth_token';

/**
 * Converts JWT_EXPIRES_IN (e.g. '1h', '30m', '15s', '7d') to milliseconds
 * so cookie maxAge aligns with the JWT exp claim.
 */
function parseDurationMs(durationStr) {
  if (typeof durationStr === 'number' && Number.isFinite(durationStr)) {
    return durationStr * 1000;
  }
  if (typeof durationStr !== 'string') {
    return 60 * 60 * 1000;
  }

  const match = durationStr.trim().match(/^(\d+)(ms|s|m|h|d)$/i);
  if (!match) {
    return 60 * 60 * 1000;
  }

  const value = Number.parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}

/**
 * Signs a minimal JWT payload containing only subject (user ID) and role.
 */
function signAuthToken(user, expiresIn = env.JWT_EXPIRES_IN) {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn,
  });
}

/**
 * Verifies a JWT signature and expiration using the server JWT_SECRET.
 */
function verifyAuthToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

/**
 * Shared cookie attributes used by both login (set) and logout (clear)
 * so browsers reliably delete the cookie on logout.
 */
function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}

module.exports = {
  AUTH_COOKIE_NAME,
  parseDurationMs,
  signAuthToken,
  verifyAuthToken,
  getAuthCookieOptions,
};

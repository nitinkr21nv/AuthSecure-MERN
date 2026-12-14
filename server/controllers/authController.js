const bcrypt = require('bcrypt');
const env = require('../config/env');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const { issueCsrfToken } = require('../middleware/csrfMiddleware');
const {
  validateRegisterInput,
  validateLoginInput,
} = require('../utils/validators');
const {
  AUTH_COOKIE_NAME,
  parseDurationMs,
  signAuthToken,
  verifyAuthToken,
  getAuthCookieOptions,
} = require('../utils/jwt');

/**
 * GET /api/auth/csrf
 * Issues a fresh double-submit CSRF token cookie and returns it to the client.
 */
const getCsrf = asyncHandler(async (_req, res) => {
  const csrfToken = issueCsrfToken(res);
  res.status(200).json({
    success: true,
    csrfToken,
  });
});

/**
 * POST /api/auth/register
 * Validates input, prevents duplicate email, hashes password with bcrypt,
 * and creates a standard user (never trusts client-supplied role).
 */
const register = asyncHandler(async (req, res) => {
  const { valid, errors, data } = validateRegisterInput(req.body);
  if (!valid) {
    throw new AppError(
      'Please fix the validation errors and try again.',
      400,
      'VALIDATION_ERROR',
      errors
    );
  }

  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    throw new AppError(
      'An account with this email address already exists.',
      409,
      'DUPLICATE_EMAIL',
      { email: 'An account with this email address already exists.' }
    );
  }

  const salt = await bcrypt.genSalt(env.BCRYPT_SALT_ROUNDS);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  // Security: Always assign 'user' role server-side to prevent privilege escalation
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: hashedPassword,
    role: 'user',
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful. You can now sign in with your credentials.',
    user: user.toSafeObject(),
  });
});

/**
 * POST /api/auth/login
 * Authenticates email/password with bcrypt.compare, updates lastLogin,
 * signs a JWT, and stores it in an HttpOnly cookie.
 */
const login = asyncHandler(async (req, res) => {
  const { valid, errors, data } = validateLoginInput(req.body);
  if (!valid) {
    throw new AppError(
      'Please provide a valid email and password.',
      400,
      'VALIDATION_ERROR',
      errors
    );
  }

  // Explicitly select +password since password has select: false on the schema
  const user = await User.findOne({ email: data.email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  user.lastLogin = new Date();
  await user.save();

  const token = signAuthToken(user);
  const decoded = verifyAuthToken(token);
  const maxAgeMs = parseDurationMs(env.JWT_EXPIRES_IN);

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getAuthCookieOptions(),
    maxAge: maxAgeMs,
  });

  const csrfToken = issueCsrfToken(res);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    user: user.toSafeObject(),
    csrfToken,
    session: {
      iat: decoded.iat ? new Date(decoded.iat * 1000).toISOString() : null,
      exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's safe profile from req.user.
 */
const getMe = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(res);
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
    session: req.auth,
    csrfToken,
  });
});

/**
 * POST /api/auth/logout
 * Clears the HttpOnly authentication cookie using matching cookie attributes.
 * Note: Clearing the cookie logs the browser out; stateless JWTs remain valid
 * until natural expiration unless server-side revocation is implemented.
 */
const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = {
  getCsrf,
  register,
  login,
  getMe,
  logout,
};

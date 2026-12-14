const env = require('../config/env');

class AppError extends Error {
  constructor(message, statusCode = 500, code = 'SERVER_ERROR', errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found.`,
    code: 'NOT_FOUND',
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  // Handle MongoDB duplicate key errors cleanly (e.g., duplicate email race)
  if (err && err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists.',
      code: 'DUPLICATE_EMAIL',
      errors: { email: 'An account with this email address already exists.' },
    });
  }

  // Handle Mongoose validation errors
  if (err && err.name === 'ValidationError') {
    const fieldErrors = {};
    for (const [key, value] of Object.entries(err.errors || {})) {
      fieldErrors[key] = value.message;
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please check your inputs.',
      code: 'VALIDATION_ERROR',
      errors: fieldErrors,
    });
  }

  // Handle malformed JSON request bodies
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
      code: 'INVALID_JSON',
    });
  }

  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const code = err instanceof AppError ? err.code : 'SERVER_ERROR';
  const message =
    statusCode >= 500
      ? 'An unexpected internal error occurred. Please try again later.'
      : err.message;

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    console.error(`[ServerError] ${err.name || 'Error'}: ${err.message}`);
  }

  const payload = {
    success: false,
    message,
    code,
  };

  if (err instanceof AppError && err.errors) {
    payload.errors = err.errors;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};

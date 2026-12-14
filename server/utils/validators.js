const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes an email address (trim + lowercase) when provided as a string.
 */
function normalizeEmail(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
}

/**
 * Evaluates password strength against the shared client/server policy.
 */
function validatePasswordStrength(password) {
  const errors = [];

  if (typeof password !== 'string') {
    return { valid: false, errors: ['Password must be a string.'] };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (password.length > 128) {
    errors.push('Password cannot exceed 128 characters.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must include at least one uppercase letter.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must include at least one lowercase letter.');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must include at least one number.');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must include at least one special character.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates registration input strictly. Ignores any non-string values
 * to prevent NoSQL operator injection (e.g., { $gt: "" }).
 */
function validateRegisterInput(body) {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: { form: 'Invalid request payload.' }, data: null };
  }

  const rawName = body.name;
  const rawEmail = body.email;
  const rawPassword = body.password;
  const rawConfirmPassword = body.confirmPassword;

  const name = typeof rawName === 'string' ? rawName.trim() : '';
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }

  const email = normalizeEmail(rawEmail);
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (typeof rawPassword !== 'string' || !rawPassword) {
    errors.password = 'Password is required.';
  } else {
    const strength = validatePasswordStrength(rawPassword);
    if (!strength.valid) {
      errors.password = strength.errors[0];
    }
  }

  if (typeof rawConfirmPassword === 'string' && rawConfirmPassword !== rawPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password: rawPassword },
  };
}

/**
 * Validates login input strictly.
 */
function validateLoginInput(body) {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: { form: 'Invalid request payload.' }, data: null };
  }

  const email = normalizeEmail(body.email);
  const password = body.password;

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

module.exports = {
  normalizeEmail,
  validatePasswordStrength,
  validateRegisterInput,
  validateLoginInput,
};

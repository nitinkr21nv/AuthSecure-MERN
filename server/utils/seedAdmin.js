const bcrypt = require('bcrypt');
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const { normalizeEmail, validatePasswordStrength } = require('./validators');

/**
 * Controlled admin seed utility.
 * Requires ADMIN_EMAIL and ADMIN_PASSWORD environment variables (no hardcoded passwords).
 */
async function seedAdmin() {
  const name = (process.env.ADMIN_NAME || 'System Administrator').trim();
  const email = normalizeEmail(process.env.ADMIN_EMAIL || '');
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.error(
      'ERROR: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed an admin user.'
    );
    process.exit(1);
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    console.error('ERROR: ADMIN_PASSWORD does not meet strength requirements:');
    for (const msg of strength.errors) {
      console.error(` - ${msg}`);
    }
    process.exit(1);
  }

  await connectDB(env.MONGODB_URI);

  try {
    const salt = await bcrypt.genSalt(env.BCRYPT_SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);

    const existing = await User.findOne({ email });
    if (existing) {
      existing.name = name;
      existing.password = hashedPassword;
      existing.role = 'admin';
      await existing.save();
      console.log(`Updated existing admin user: ${email}`);
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'admin',
      });
      console.log(`Created admin user: ${email}`);
    }
  } finally {
    await disconnectDB();
  }
}

seedAdmin().catch((err) => {
  console.error(`Admin seed failed: ${err.message}`);
  process.exit(1);
});

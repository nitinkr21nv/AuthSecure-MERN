const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from server/.env if present
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    'FATAL: JWT_SECRET environment variable must be set and at least 32 characters long.'
  );
}

const PORT = Number.parseInt(process.env.PORT || '5000', 10);
const MONGODB_URI = process.env.MONGODB_URI || '';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const CLIENT_URL =
  process.env.CLIENT_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:5173';
const ALLOWED_ORIGINS = Array.from(
  new Set(
    [
      ...CLIENT_URL.split(',').map((u) => u.trim()),
      process.env.RENDER_EXTERNAL_URL?.trim(),
    ].filter(Boolean)
  )
);
const BCRYPT_SALT_ROUNDS = Math.min(
  Math.max(Number.parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10) || 12, 10),
  14
);

module.exports = {
  NODE_ENV,
  isProduction,
  PORT,
  MONGODB_URI,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  CLIENT_URL,
  ALLOWED_ORIGINS,
  BCRYPT_SALT_ROUNDS,
};

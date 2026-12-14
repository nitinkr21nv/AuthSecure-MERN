const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Never logs the full connection URI to avoid leaking credentials.
 */
async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Maps Mongoose readyState numeric codes to human-readable status strings.
 * 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
 */
function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    state: states[readyState] || 'unknown',
  };
}

module.exports = {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
};

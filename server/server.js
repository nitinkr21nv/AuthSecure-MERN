const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDB(env.MONGODB_URI);
    console.log('[Database] Connected to MongoDB successfully.');
  } catch (err) {
    console.error(`[Database] Failed to connect to MongoDB: ${err.message}`);
    console.error('[Database] Server will start in degraded mode (/api/health returns 503).');
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[Server] AuthSecure API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    console.log(`[Server] ${signal} received. Closing server...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();

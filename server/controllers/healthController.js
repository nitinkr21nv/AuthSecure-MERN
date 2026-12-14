const { getDatabaseStatus } = require('../config/db');

/**
 * GET /api/health
 * Returns server and database readiness without exposing secrets or URIs.
 */
function getHealth(_req, res) {
  const db = getDatabaseStatus();
  const statusCode = db.connected ? 200 : 503;

  res.status(statusCode).json({
    success: db.connected,
    status: db.connected ? 'ok' : 'degraded',
    server: 'running',
    database: db.state,
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  getHealth,
};

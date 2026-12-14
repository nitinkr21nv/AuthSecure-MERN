const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const sanitizeMiddleware = require('./middleware/sanitizeMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');
const { csrfProtection } = require('./middleware/csrfMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security HTTP headers
app.use(helmet());

// Explicit CORS configuration allowing credentials only from CLIENT_URL
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g. same-origin, curl, server-to-server)
      if (!origin || origin === env.CLIENT_URL) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  })
);

// Parse JSON payloads with strict size limit and cookies
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

// Sanitize request objects against NoSQL operator injection
app.use(sanitizeMiddleware);

// General API rate limit and CSRF guard for cookie-authenticated mutations
app.use('/api', apiLimiter);
app.use('/api', csrfProtection);

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

// Centralized 404 & error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

const fs = require('fs');
const path = require('path');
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

// Trust reverse proxy (e.g. Render) for accurate client IPs & HTTPS cookies
app.set('trust proxy', 1);

// Security HTTP headers (CSP allows Google Fonts and data: SVG favicon)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", ...env.ALLOWED_ORIGINS],
      },
    },
  })
);

// Explicit CORS configuration allowing credentials only from allowed origins
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g. same-origin, curl, server-to-server)
      if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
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

// Keep API 404 responses strictly JSON even when serving SPA static assets
app.use('/api', notFoundHandler);

// Serve built React frontend in production when client/dist exists
const clientDistPath = path.resolve(__dirname, '..', 'client', 'dist');
if (env.isProduction && fs.existsSync(path.join(clientDistPath, 'index.html'))) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Centralized 404 & error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

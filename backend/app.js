const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const mongoose = require('mongoose');
const env = require('./config/env');
const AppError = require('./utils/AppError');
const { validateOriginAndCsrf } = require('./middleware/csrfMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const rbacTestRoutes = require('./routes/rbacTestRoutes');
const companyRoutes = require('./routes/companyRoutes');
const contactRoutes = require('./routes/contactRoutes');
const leadRoutes = require('./routes/leadRoutes');
const activityRoutes = require('./routes/activityRoutes');
const campaignRoutes = require('./routes/campaignRoutes');

const app = express();

app.set('trust proxy', 1);
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (no Origin header) and configured frontend origins
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new AppError(`Origin ${origin} is not permitted by CORS.`, 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Health check endpoint (Phase 1)
app.get('/api/health', (_req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'MarketPulse API',
    environment: env.nodeEnv,
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// Enforce origin and double-submit CSRF protection for state-changing API routes
app.use('/api', validateOriginAndCsrf);

// Phase 2 routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rbac-test', rbacTestRoutes);

// Phase 3 core business routes
app.use('/api/companies', companyRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/campaigns', campaignRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

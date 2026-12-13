const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const noopLimiter = (_req, _res, next) => next();

const createLimiter = (options) => {
  if (env.nodeEnv === 'test') {
    return noopLimiter;
  }
  return rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });
};

const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 400,
  message: {
    status: 'fail',
    message: 'Too many requests from this IP. Please try again later.',
  },
});

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: {
    status: 'fail',
    message: 'Too many authentication attempts. Please wait a few minutes.',
  },
});

const trackingLimiter = createLimiter({
  windowMs: 1 * 60 * 1000,
  max: 120,
  message: {
    status: 'fail',
    message: 'Tracking rate limit exceeded.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  trackingLimiter,
};

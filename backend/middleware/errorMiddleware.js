const { env } = require('../config/env');
const AppError = require('../utils/AppError');

const normalizeMongooseError = (err) => {
  if (err.name === 'CastError') {
    return new AppError(`Invalid value for field '${err.path}'.`, 400);
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const fieldName = fields.length > 0 ? fields.join(', ') : 'record';
    return new AppError(`Duplicate value for ${fieldName}.`, 409);
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((item) => item.message);
    return new AppError(details[0] || 'Validation failed.', 400, details);
  }

  if (err.name === 'MulterError') {
    return new AppError(`File upload error: ${err.message}`, 400);
  }

  return err;
};

const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  const normalized = normalizeMongooseError(err);
  const statusCode = normalized.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError && env.nodeEnv !== 'test') {
    console.error('[MarketPulse Error]', err);
  }

  const responseBody = {
    status: normalized.status || (isServerError ? 'error' : 'fail'),
    message: isServerError && env.isProduction ? 'Internal server error.' : normalized.message || 'Internal server error.',
  };

  if (normalized.details) {
    responseBody.details = normalized.details;
  }

  if (!env.isProduction && env.nodeEnv !== 'test' && isServerError && err.stack) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

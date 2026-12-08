const AppError = require('../utils/AppError');

const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const fieldErrors = {};
    Object.entries(err.errors || {}).forEach(([field, validationErr]) => {
      fieldErrors[field] = validationErr.message;
    });
    message = 'Validation failed. Please check the highlighted fields.';
    details = fieldErrors;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'record';
    if (duplicateField === 'email') {
      message = 'An account with this email address already exists.';
      details = { email: message };
    } else {
      message = `Duplicate value for ${duplicateField}.`;
    }
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication session has expired.';
  }

  const responseBody = {
    success: false,
    message,
  };

  if (details) {
    responseBody.errors = details;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    responseBody.stack = err.stack;
  }

  return res.status(statusCode).json(responseBody);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

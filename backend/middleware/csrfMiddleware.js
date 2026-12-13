const AppError = require('../utils/AppError');
const { CSRF_COOKIE_NAME, TOKEN_COOKIE_NAME } = require('../utils/tokenUtils');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/logout',
  '/api/activities/track',
  '/api/health',
];

const csrfProtect = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const requestPath = (req.originalUrl || req.url || '').split('?')[0];
  if (CSRF_EXEMPT_PATHS.includes(requestPath)) {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  if (!req.cookies?.[TOKEN_COOKIE_NAME]) {
    return next();
  }

  const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME];
  const csrfHeader = req.headers['x-csrf-token'];

  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
    return next(new AppError('Invalid or missing CSRF token.', 403));
  }

  return next();
};

module.exports = { csrfProtect };

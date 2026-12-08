const crypto = require('crypto');
const AppError = require('../utils/AppError');
const env = require('../config/env');
const { COOKIE_NAMES } = require('../utils/constants');
const { getCsrfCookieOptions } = require('../utils/tokenUtils');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const isAllowedOrigin = (originHeader) => {
  if (!originHeader) return true;
  const normalized = originHeader.replace(/\/+$/, '');
  return env.allowedOrigins.includes(normalized);
};

const extractOriginFromReferer = (refererHeader) => {
  if (!refererHeader) return null;
  try {
    const parsed = new URL(refererHeader);
    return parsed.origin;
  } catch {
    return 'INVALID_REFERER';
  }
};

const timingSafeCompare = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) {
    return false;
  }
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Generates or reuses a CSRF token stored in the readable mp_csrf cookie.
 */
const issueCsrfToken = (req, res) => {
  const existing = req.cookies?.[COOKIE_NAMES.CSRF];
  const token = existing && /^[a-f0-9]{64}$/i.test(existing)
    ? existing
    : crypto.randomBytes(32).toString('hex');

  res.cookie(COOKIE_NAMES.CSRF, token, getCsrfCookieOptions());
  return token;
};

/**
 * Validates Origin/Referer and double-submit CSRF token for state-changing requests.
 */
const validateOriginAndCsrf = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  const origin = req.get('origin');
  if (origin && !isAllowedOrigin(origin)) {
    return next(new AppError('Request origin is not allowed.', 403));
  }

  if (!origin) {
    const referer = req.get('referer');
    if (referer) {
      const refererOrigin = extractOriginFromReferer(referer);
      if (refererOrigin === 'INVALID_REFERER' || !isAllowedOrigin(refererOrigin)) {
        return next(new AppError('Request referer origin is not allowed.', 403));
      }
    }
  }

  const cookieToken = req.cookies?.[COOKIE_NAMES.CSRF];
  const headerToken = req.get('x-csrf-token');

  if (!timingSafeCompare(cookieToken, headerToken)) {
    return next(new AppError('Invalid or missing CSRF token.', 403));
  }

  return next();
};

module.exports = {
  issueCsrfToken,
  validateOriginAndCsrf,
};

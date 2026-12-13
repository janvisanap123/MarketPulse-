const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const TOKEN_COOKIE_NAME = 'mp_token';
const CSRF_COOKIE_NAME = 'mp_csrf';

const signAccessToken = (user) => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      tokenVersion: user.tokenVersion || 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

const verifyAccessToken = (token) => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.verify(token, env.jwtSecret);
};

const getCookieBaseOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const getCsrfCookieOptions = () => ({
  httpOnly: false,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const setAuthCookies = (res, token) => {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie(TOKEN_COOKIE_NAME, token, getCookieBaseOptions());
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());
  return csrfToken;
};

const clearAuthCookies = (res) => {
  const base = getCookieBaseOptions();
  const csrf = getCsrfCookieOptions();
  res.clearCookie(TOKEN_COOKIE_NAME, { ...base, maxAge: undefined });
  res.clearCookie(CSRF_COOKIE_NAME, { ...csrf, maxAge: undefined });
};

module.exports = {
  TOKEN_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  signAccessToken,
  verifyAccessToken,
  setAuthCookies,
  clearAuthCookies,
};

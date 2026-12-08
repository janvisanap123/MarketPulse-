const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error('JWT_SECRET must be configured in environment variables (min 16 characters).');
  }
  return secret;
};

const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || '7d';

/**
 * Parses common JWT duration strings (e.g., "7d", "12h", "30m", "60s") to milliseconds.
 */
const parseDurationToMs = (duration) => {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const str = String(duration || '7d').trim();
  const match = str.match(/^(\d+)\s*([smhd])?$/i);
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * (multipliers[unit] || 1000);
};

const signAccessToken = (user) => {
  const secret = getJwtSecret();
  const expiresIn = getJwtExpiresIn();

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      tv: typeof user.tokenVersion === 'number' ? user.tokenVersion : 0,
    },
    secret,
    { expiresIn }
  );
};

const verifyAccessToken = (token) => {
  const secret = getJwtSecret();
  return jwt.verify(token, secret);
};

const getAuthCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: parseDurationToMs(getJwtExpiresIn()),
  };
};

const getClearAuthCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
};

const getCsrfCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  };
};

module.exports = {
  signAccessToken,
  verifyAccessToken,
  parseDurationToMs,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  getCsrfCookieOptions,
};

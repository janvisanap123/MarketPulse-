const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { TOKEN_COOKIE_NAME, verifyAccessToken } = require('../utils/tokenUtils');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      return { token: bearerToken, transport: 'bearer' };
    }
  }

  const cookieToken = req.cookies?.[TOKEN_COOKIE_NAME];
  if (cookieToken) {
    return { token: cookieToken, transport: 'cookie' };
  }

  return { token: null, transport: null };
};

const protect = asyncHandler(async (req, _res, next) => {
  const { token, transport } = extractToken(req);

  if (!token) {
    throw new AppError('Authentication required. Please log in to continue.', 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Your session has expired. Please log in again.', 401);
    }
    throw new AppError('Invalid authentication token.', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new AppError('User account is inactive or no longer exists.', 401);
  }

  if ((user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
    throw new AppError('Session has been revoked. Please log in again.', 401);
  }

  req.user = user;
  req.authTransport = transport;
  next();
});

module.exports = { protect, extractToken };

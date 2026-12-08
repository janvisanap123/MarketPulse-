const User = require('../models/User');
const AppError = require('../utils/AppError');
const { COOKIE_NAMES } = require('../utils/constants');
const { verifyAccessToken } = require('../utils/tokenUtils');

/**
 * Verifies the HTTP-only JWT cookie and attaches the active user to req.user.
 */
const authenticate = async (req, _res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAMES.AUTH];
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401));
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Session has expired. Please sign in again.', 401));
      }
      return next(new AppError('Invalid authentication session. Please sign in again.', 401));
    }

    if (!decoded?.sub) {
      return next(new AppError('Invalid authentication token payload.', 401));
    }

    const user = await User.findById(decoded.sub).select('+passwordChangedAt +tokenVersion');
    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
    }

    if (user.changedPasswordAfter(decoded.iat, decoded.tv ?? 0)) {
      return next(new AppError('Password was changed recently. Please sign in again.', 401));
    }

    req.user = user.toSafeJSON();
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  authenticate,
};

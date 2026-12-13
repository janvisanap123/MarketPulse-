const AppError = require('../utils/AppError');
const { isValidObjectId } = require('../utils/queryHelpers');

const validateObjectId = (...paramNames) => (req, _res, next) => {
  const keys = paramNames.length > 0 ? paramNames : ['id'];

  for (const key of keys) {
    const value = req.params[key];
    if (!isValidObjectId(value)) {
      return next(new AppError(`Invalid identifier format for parameter '${key}'.`, 400));
    }
  }

  return next();
};

module.exports = { validateObjectId };

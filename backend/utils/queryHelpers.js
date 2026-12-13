const mongoose = require('mongoose');

const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const buildPagination = (query = {}, maxLimit = 100) => {
  const page = parsePositiveInt(query.page, 1);
  const requestedLimit = parsePositiveInt(query.limit, 10);
  const limit = Math.min(requestedLimit, maxLimit);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

const buildSort = (sortBy, sortOrder, allowedFields = ['createdAt'], defaultField = 'createdAt') => {
  const safeField = allowedFields.includes(sortBy) ? sortBy : defaultField;
  const direction = String(sortOrder).toLowerCase() === 'asc' ? 1 : -1;
  return { [safeField]: direction };
};

const isValidObjectId = (id) => Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

module.exports = {
  escapeRegex,
  buildPagination,
  buildSort,
  isValidObjectId,
};

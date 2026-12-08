const escapeRegex = (value = '') =>
  String(value).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPaginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

module.exports = {
  escapeRegex,
  parsePagination,
  buildPaginationMeta,
};

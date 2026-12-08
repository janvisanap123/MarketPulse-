const asyncHandler = require('../utils/asyncHandler');
const activityService = require('../services/activityService');

const getDemoCompanies = asyncHandler(async (_req, res) => {
  const companies = await activityService.listDemoCompanies();
  return res.status(200).json({
    success: true,
    companies,
  });
});

const getActivities = asyncHandler(async (req, res) => {
  const result = await activityService.listActivities(req.query, req.user);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const recordActivity = asyncHandler(async (req, res) => {
  const result = await activityService.recordActivity(req.body);
  const statusCode = result.duplicate ? 200 : 201;

  return res.status(statusCode).json({
    success: true,
    message: result.duplicate
      ? 'Duplicate activity event ignored to protect intent score integrity.'
      : 'Website activity recorded successfully.',
    ...result,
  });
});

module.exports = {
  getDemoCompanies,
  getActivities,
  recordActivity,
};

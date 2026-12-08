const asyncHandler = require('../utils/asyncHandler');
const campaignService = require('../services/campaignService');

const matchCompanies = asyncHandler(async (req, res) => {
  const rawSizes = req.query.targetCompanySizes;
  const targetCompanySizes = Array.isArray(rawSizes)
    ? rawSizes
    : typeof rawSizes === 'string' && rawSizes.trim()
      ? rawSizes.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const companies = await campaignService.matchTargetCompanies({
    targetIndustry: req.query.targetIndustry,
    targetLocation: req.query.targetLocation,
    targetCompanySizes,
    minimumIntentScore: req.query.minimumIntentScore,
  });

  return res.status(200).json({
    success: true,
    count: companies.length,
    companies,
  });
});

const getCampaigns = asyncHandler(async (req, res) => {
  const result = await campaignService.listCampaigns(req.query);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const getCampaignById = asyncHandler(async (req, res) => {
  const result = await campaignService.getCampaignById(req.params.id);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const createCampaign = asyncHandler(async (req, res) => {
  const result = await campaignService.createCampaign(req.body, req.user);
  return res.status(201).json({
    success: true,
    message: 'Campaign created successfully.',
    ...result,
  });
});

const updateCampaign = asyncHandler(async (req, res) => {
  const result = await campaignService.updateCampaign(req.params.id, req.body);
  return res.status(200).json({
    success: true,
    message: 'Campaign updated successfully.',
    ...result,
  });
});

const deleteCampaign = asyncHandler(async (req, res) => {
  const archive = req.query.archive === 'true';
  const result = await campaignService.deleteCampaign(req.params.id, { archive });
  return res.status(200).json({
    success: true,
    message: result.archived
      ? 'Campaign archived successfully.'
      : 'Campaign deleted successfully.',
    ...result,
  });
});

const associateCompanies = asyncHandler(async (req, res) => {
  const result = await campaignService.associateCompanies(req.params.id, req.body.companyIds);
  return res.status(200).json({
    success: true,
    message: 'Companies associated with campaign successfully.',
    ...result,
  });
});

const removeCompanyFromCampaign = asyncHandler(async (req, res) => {
  const result = await campaignService.removeCompanyFromCampaign(
    req.params.id,
    req.params.companyId
  );
  return res.status(200).json({
    success: true,
    message: 'Company removed from campaign.',
    ...result,
  });
});

const updateCampaignAccountEngagement = asyncHandler(async (req, res) => {
  const result = await campaignService.updateCampaignAccountEngagement(
    req.params.id,
    req.params.companyId,
    req.body
  );
  return res.status(200).json({
    success: true,
    message: 'Campaign engagement updated.',
    ...result,
  });
});

module.exports = {
  matchCompanies,
  getCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  associateCompanies,
  removeCompanyFromCampaign,
  updateCampaignAccountEngagement,
};

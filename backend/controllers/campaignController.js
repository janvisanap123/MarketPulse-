const asyncHandler = require('../utils/asyncHandler');
const campaignService = require('../services/campaignService');

const listCampaigns = asyncHandler(async (req, res) => {
  const result = await campaignService.listCampaigns(req.query);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const getCampaignById = asyncHandler(async (req, res) => {
  const result = await campaignService.getCampaignById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const createCampaign = asyncHandler(async (req, res) => {
  const result = await campaignService.createCampaign(req.body, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Campaign created successfully.',
    data: result,
  });
});

const updateCampaign = asyncHandler(async (req, res) => {
  const result = await campaignService.updateCampaign(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Campaign updated successfully.',
    data: result,
  });
});

const deleteCampaign = asyncHandler(async (req, res) => {
  await campaignService.deleteCampaign(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Campaign deleted successfully.',
  });
});

const previewAudience = asyncHandler(async (req, res) => {
  const companies = await campaignService.matchTargetAudienceCompanies(req.query);
  res.status(200).json({
    status: 'success',
    data: { companies },
  });
});

const addTargetAccounts = asyncHandler(async (req, res) => {
  const result = await campaignService.addTargetAccounts(
    req.params.id,
    req.body.companyIds,
    req.user
  );
  res.status(200).json({
    status: 'success',
    message: 'Target companies added to campaign.',
    data: result,
  });
});

const updateAccountEngagement = asyncHandler(async (req, res) => {
  const result = await campaignService.updateAccountEngagement(
    req.params.id,
    req.params.accountId,
    req.body.engagementStatus
  );
  res.status(200).json({
    status: 'success',
    message: 'Campaign account engagement updated.',
    data: result,
  });
});

const removeTargetAccount = asyncHandler(async (req, res) => {
  const result = await campaignService.removeTargetAccount(req.params.id, req.params.accountId);
  res.status(200).json({
    status: 'success',
    message: 'Company removed from campaign.',
    data: result,
  });
});

module.exports = {
  listCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  previewAudience,
  addTargetAccounts,
  updateAccountEngagement,
  removeTargetAccount,
};

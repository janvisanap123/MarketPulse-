const Campaign = require('../models/Campaign');
const CampaignAccount = require('../models/CampaignAccount');
const Company = require('../models/Company');
const AppError = require('../utils/AppError');
const { CAMPAIGN_ACCOUNT_STATUSES, CAMPAIGN_STATUSES } = require('../utils/constants');
const { buildPagination, escapeRegex, isValidObjectId } = require('../utils/queryHelpers');

const buildCampaignSummaryMap = async (campaignIds) => {
  if (!campaignIds || campaignIds.length === 0) {
    return new Map();
  }

  const rows = await CampaignAccount.aggregate([
    { $match: { campaign: { $in: campaignIds } } },
    {
      $group: {
        _id: '$campaign',
        totalAccounts: { $sum: 1 },
        targetedCount: {
          $sum: { $cond: [{ $eq: ['$engagementStatus', 'targeted'] }, 1, 0] },
        },
        engagedCount: {
          $sum: { $cond: [{ $eq: ['$engagementStatus', 'engaged'] }, 1, 0] },
        },
        convertedCount: {
          $sum: { $cond: [{ $eq: ['$engagementStatus', 'converted'] }, 1, 0] },
        },
      },
    },
  ]);

  const map = new Map();
  rows.forEach((row) => {
    map.set(String(row._id), {
      totalAccounts: row.totalAccounts,
      targetedCount: row.targetedCount,
      engagedCount: row.engagedCount,
      convertedCount: row.convertedCount,
    });
  });
  return map;
};

const listCampaigns = async (query = {}) => {
  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (query.status && CAMPAIGN_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { channel: regex }];
  }

  const [campaigns, total] = await Promise.all([
    Campaign.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Campaign.countDocuments(filter),
  ]);

  const summaryMap = await buildCampaignSummaryMap(campaigns.map((c) => c._id));
  const enriched = campaigns.map((campaign) => {
    const plain = campaign.toJSON();
    plain.performance = summaryMap.get(String(campaign._id)) || {
      totalAccounts: 0,
      targetedCount: 0,
      engagedCount: 0,
      convertedCount: 0,
    };
    return plain;
  });

  return {
    campaigns: enriched,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getCampaignById = async (campaignId) => {
  const campaign = await Campaign.findById(campaignId).populate('createdBy', 'name email role');
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  const accounts = await CampaignAccount.find({ campaign: campaign._id })
    .populate('company', 'name domain industry location intentScore intentLevel status')
    .populate('addedBy', 'name email')
    .sort({ createdAt: -1 });

  const performance = {
    totalAccounts: accounts.length,
    targetedCount: accounts.filter((a) => a.engagementStatus === 'targeted').length,
    engagedCount: accounts.filter((a) => a.engagementStatus === 'engaged').length,
    convertedCount: accounts.filter((a) => a.engagementStatus === 'converted').length,
  };

  return {
    campaign,
    accounts,
    performance,
  };
};

const createCampaign = async (payload, currentUser) => {
  const campaign = await Campaign.create({
    name: payload.name,
    description: payload.description || '',
    channel: payload.channel || 'Email & Executive Outreach',
    status: payload.status || 'Draft',
    targetAudience: payload.targetAudience || {},
    budget: Number(payload.budget) || 0,
    startDate: payload.startDate || null,
    endDate: payload.endDate || null,
    createdBy: currentUser._id,
  });

  if (Array.isArray(payload.companyIds) && payload.companyIds.length > 0) {
    await addTargetAccounts(campaign._id, payload.companyIds, currentUser);
  }

  return getCampaignById(campaign._id);
};

const updateCampaign = async (campaignId, payload) => {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  const fields = ['name', 'description', 'channel', 'status', 'targetAudience', 'budget', 'startDate', 'endDate'];
  fields.forEach((field) => {
    if (payload[field] !== undefined) {
      campaign[field] = field === 'budget' ? Number(payload[field]) || 0 : payload[field];
    }
  });

  await campaign.save();
  return getCampaignById(campaign._id);
};

const deleteCampaign = async (campaignId) => {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  await CampaignAccount.deleteMany({ campaign: campaign._id });
  await campaign.deleteOne();
  return { deleted: true };
};

const matchTargetAudienceCompanies = async (audience = {}) => {
  const filter = { status: 'active' };

  if (audience.industry) {
    filter.industry = new RegExp(escapeRegex(String(audience.industry).trim()), 'i');
  }
  if (audience.location) {
    filter.location = new RegExp(escapeRegex(String(audience.location).trim()), 'i');
  }
  if (audience.intentLevel) {
    filter.intentLevel = audience.intentLevel;
  }
  if (audience.minIntentScore !== undefined && audience.minIntentScore !== '') {
    const score = Number(audience.minIntentScore);
    if (Number.isFinite(score) && score > 0) {
      filter.intentScore = { $gte: score };
    }
  }

  return Company.find(filter)
    .select('name domain industry location size intentScore intentLevel annualRevenue')
    .sort({ intentScore: -1 })
    .limit(100);
};

const addTargetAccounts = async (campaignId, companyIds, currentUser) => {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  if (!Array.isArray(companyIds) || companyIds.length === 0) {
    throw new AppError('Please provide at least one company ID to associate.', 400);
  }

  const validIds = [...new Set(companyIds.map((id) => String(id)))];
  for (const id of validIds) {
    if (!isValidObjectId(id)) {
      throw new AppError(`Invalid company ID: ${id}`, 400);
    }
  }

  const companies = await Company.find({ _id: { $in: validIds } }).select('_id');
  if (companies.length !== validIds.length) {
    throw new AppError('One or more referenced companies were not found.', 404);
  }

  for (const companyDoc of companies) {
    await CampaignAccount.updateOne(
      { campaign: campaign._id, company: companyDoc._id },
      {
        $setOnInsert: {
          campaign: campaign._id,
          company: companyDoc._id,
          engagementStatus: 'targeted',
          addedBy: currentUser._id,
        },
      },
      { upsert: true }
    );
  }

  return getCampaignById(campaign._id);
};

const updateAccountEngagement = async (campaignId, accountId, engagementStatus) => {
  if (!CAMPAIGN_ACCOUNT_STATUSES.includes(engagementStatus)) {
    throw new AppError('Invalid engagement status. Use targeted, engaged, or converted.', 400);
  }

  const account = await CampaignAccount.findOne({ _id: accountId, campaign: campaignId });
  if (!account) {
    throw new AppError('Campaign account association not found.', 404);
  }

  account.engagementStatus = engagementStatus;
  if (engagementStatus === 'engaged' || engagementStatus === 'converted') {
    account.engagedAt = account.engagedAt || new Date();
  }
  await account.save();

  return getCampaignById(campaignId);
};

const removeTargetAccount = async (campaignId, accountId) => {
  const account = await CampaignAccount.findOne({ _id: accountId, campaign: campaignId });
  if (!account) {
    throw new AppError('Campaign account association not found.', 404);
  }
  await account.deleteOne();
  return getCampaignById(campaignId);
};

module.exports = {
  listCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  matchTargetAudienceCompanies,
  addTargetAccounts,
  updateAccountEngagement,
  removeTargetAccount,
};

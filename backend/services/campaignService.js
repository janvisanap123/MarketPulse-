const mongoose = require('mongoose');
const Campaign = require('../models/Campaign');
const CampaignAccount = require('../models/CampaignAccount');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const AppError = require('../utils/AppError');
const {
  ACTIVITY_TYPES,
  CAMPAIGN_ENGAGEMENT_STATUSES,
  CAMPAIGN_STATUSES,
  COMPANY_SIZES,
} = require('../utils/constants');
const {
  escapeRegex,
  parsePagination,
  buildPaginationMeta,
} = require('../utils/queryHelpers');

const buildAudienceCompanyFilter = ({
  targetIndustry,
  targetLocation,
  targetCompanySizes,
  minimumIntentScore,
}) => {
  const filter = { isArchived: { $ne: true } };

  if (targetIndustry && typeof targetIndustry === 'string' && targetIndustry.trim()) {
    filter.industry = new RegExp(escapeRegex(targetIndustry), 'i');
  }

  if (targetLocation && typeof targetLocation === 'string' && targetLocation.trim()) {
    const locRegex = new RegExp(escapeRegex(targetLocation), 'i');
    filter.$or = [{ location: locRegex }, { country: locRegex }];
  }

  if (Array.isArray(targetCompanySizes) && targetCompanySizes.length > 0) {
    const validSizes = targetCompanySizes.filter((s) => COMPANY_SIZES.includes(s));
    if (validSizes.length > 0) {
      filter.companySize = { $in: validSizes };
    }
  }

  const minScore = Number(minimumIntentScore);
  if (Number.isFinite(minScore) && minScore > 0) {
    filter.intentScore = { $gte: minScore };
  }

  return filter;
};

const matchTargetCompanies = async (criteria = {}) => {
  const filter = buildAudienceCompanyFilter(criteria);
  return Company.find(filter)
    .select(
      'companyName industry location country companySize status intentScore intentClassification employeeCount annualRevenue'
    )
    .sort({ intentScore: -1, companyName: 1 })
    .lean();
};

const computeCampaignAnalytics = async (campaignId) => {
  const accounts = await CampaignAccount.find({ campaignId })
    .populate(
      'companyId',
      'companyName industry location country companySize status intentScore intentClassification'
    )
    .sort({ addedAt: -1 })
    .lean();

  const validAccounts = accounts.filter((a) => a.companyId);
  const companyIds = validAccounts.map((a) => a.companyId._id);

  if (companyIds.length === 0) {
    return {
      accounts: [],
      analytics: {
        totalTargetedCompanies: 0,
        totalContactsTargeted: 0,
        totalEnquiries: 0,
        convertedLeads: 0,
        conversionRate: 0,
      },
    };
  }

  const [totalContactsTargeted, activityEnquiries, convertedLeads] = await Promise.all([
    Contact.countDocuments({ companyId: { $in: companyIds } }),
    Activity.countDocuments({
      companyId: { $in: companyIds },
      eventType: ACTIVITY_TYPES.CONTACT_SUBMISSION,
    }),
    Lead.countDocuments({
      companyId: { $in: companyIds },
      status: 'Converted',
    }),
  ]);

  const recordedAccountEnquiries = validAccounts.reduce(
    (sum, acc) => sum + (Number(acc.enquiriesCount) || 0),
    0
  );
  const totalEnquiries = Math.max(activityEnquiries, recordedAccountEnquiries);
  const totalTargetedCompanies = companyIds.length;
  const conversionRate =
    totalTargetedCompanies > 0
      ? Number(((convertedLeads / totalTargetedCompanies) * 100).toFixed(1))
      : 0;

  return {
    accounts: validAccounts,
    analytics: {
      totalTargetedCompanies,
      totalContactsTargeted,
      totalEnquiries,
      convertedLeads,
      conversionRate,
    },
  };
};

const validateCampaignPayload = (payload, { isUpdate = false } = {}) => {
  const fieldErrors = {};
  const data = {};

  if (!isUpdate || payload.campaignName !== undefined) {
    const name = typeof payload.campaignName === 'string' ? payload.campaignName.trim() : '';
    if (!name || name.length < 2) {
      fieldErrors.campaignName = 'Campaign name must be at least 2 characters.';
    } else if (name.length > 140) {
      fieldErrors.campaignName = 'Campaign name must not exceed 140 characters.';
    } else {
      data.campaignName = name;
    }
  }

  if (payload.description !== undefined) {
    data.description = typeof payload.description === 'string' ? payload.description.trim() : '';
  }

  if (payload.targetIndustry !== undefined) {
    data.targetIndustry =
      typeof payload.targetIndustry === 'string' ? payload.targetIndustry.trim() : '';
  }

  if (payload.targetLocation !== undefined) {
    data.targetLocation =
      typeof payload.targetLocation === 'string' ? payload.targetLocation.trim() : '';
  }

  if (payload.targetCompanySizes !== undefined) {
    if (!Array.isArray(payload.targetCompanySizes)) {
      fieldErrors.targetCompanySizes = 'Target company sizes must be an array.';
    } else {
      const invalid = payload.targetCompanySizes.filter((s) => !COMPANY_SIZES.includes(s));
      if (invalid.length > 0) {
        fieldErrors.targetCompanySizes = 'Invalid company size selected.';
      } else {
        data.targetCompanySizes = payload.targetCompanySizes;
      }
    }
  }

  if (payload.minimumIntentScore !== undefined && payload.minimumIntentScore !== '') {
    const score = Number(payload.minimumIntentScore);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      fieldErrors.minimumIntentScore = 'Minimum intent score must be between 0 and 100.';
    } else {
      data.minimumIntentScore = score;
    }
  }

  if (!isUpdate || payload.startDate !== undefined) {
    const start = payload.startDate ? new Date(payload.startDate) : null;
    if (!start || Number.isNaN(start.getTime())) {
      fieldErrors.startDate = 'Valid start date is required.';
    } else {
      data.startDate = start;
    }
  }

  if (!isUpdate || payload.endDate !== undefined) {
    const end = payload.endDate ? new Date(payload.endDate) : null;
    if (!end || Number.isNaN(end.getTime())) {
      fieldErrors.endDate = 'Valid end date is required.';
    } else {
      data.endDate = end;
    }
  }

  if (payload.status !== undefined) {
    if (!CAMPAIGN_STATUSES.includes(payload.status)) {
      fieldErrors.status = 'Status must be Draft, Active, or Completed.';
    } else {
      data.status = payload.status;
    }
  }

  if (payload.isArchived !== undefined) {
    data.isArchived = Boolean(payload.isArchived);
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Campaign validation failed.', 400, fieldErrors);
  }

  return data;
};

const listCampaigns = async (query) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
  const filter = {};

  if (query.includeArchived !== 'true') {
    filter.isArchived = { $ne: true };
  }

  if (query.status && CAMPAIGN_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { campaignName: regex },
      { targetIndustry: regex },
      { targetLocation: regex },
    ];
  }

  const [campaigns, total] = await Promise.all([
    Campaign.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Campaign.countDocuments(filter),
  ]);

  const campaignsWithAnalytics = await Promise.all(
    campaigns.map(async (campaign) => {
      const { analytics } = await computeCampaignAnalytics(campaign._id);
      return {
        ...campaign,
        analytics,
      };
    })
  );

  return {
    campaigns: campaignsWithAnalytics,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

const getCampaignById = async (campaignId) => {
  const campaign = await Campaign.findById(campaignId)
    .populate('createdBy', 'name email role')
    .lean();

  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  const { accounts, analytics } = await computeCampaignAnalytics(campaign._id);

  return {
    campaign,
    accounts,
    analytics,
  };
};

const associateCompanies = async (campaignId, companyIds = []) => {
  const campaign = await Campaign.findById(campaignId).lean();
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  if (!Array.isArray(companyIds) || companyIds.length === 0) {
    throw new AppError('Select at least one company to associate with the campaign.', 400);
  }

  const validIds = companyIds.filter((id) => mongoose.Types.ObjectId.isValid(String(id)));
  if (validIds.length !== companyIds.length) {
    throw new AppError('One or more company identifiers are invalid.', 400);
  }

  const companies = await Company.find({ _id: { $in: validIds } }).select('_id').lean();
  if (companies.length !== validIds.length) {
    throw new AppError('One or more selected companies do not exist.', 404);
  }

  const ops = validIds.map((companyId) => ({
    updateOne: {
      filter: { campaignId, companyId },
      update: {
        $setOnInsert: {
          campaignId,
          companyId,
          engagementStatus: 'Targeted',
          enquiriesCount: 0,
          convertedLeadsCount: 0,
          addedAt: new Date(),
        },
      },
      upsert: true,
    },
  }));

  await CampaignAccount.bulkWrite(ops);
  return getCampaignById(campaignId);
};

const createCampaign = async (payload, requester) => {
  const data = validateCampaignPayload(payload, { isUpdate: false });

  if (data.endDate < data.startDate) {
    throw new AppError('End date must be on or after the start date.', 400, {
      endDate: 'End date must be on or after the start date.',
    });
  }

  const campaign = await Campaign.create({
    ...data,
    createdBy: requester.id,
  });

  if (Array.isArray(payload.companyIds) && payload.companyIds.length > 0) {
    await associateCompanies(campaign._id, payload.companyIds);
  } else if (payload.autoSelectMatching) {
    const matched = await matchTargetCompanies({
      targetIndustry: data.targetIndustry,
      targetLocation: data.targetLocation,
      targetCompanySizes: data.targetCompanySizes,
      minimumIntentScore: data.minimumIntentScore,
    });
    if (matched.length > 0) {
      await associateCompanies(
        campaign._id,
        matched.map((c) => c._id)
      );
    }
  }

  return getCampaignById(campaign._id);
};

const updateCampaign = async (campaignId, payload) => {
  const existing = await Campaign.findById(campaignId);
  if (!existing) {
    throw new AppError('Campaign not found.', 404);
  }

  const updates = validateCampaignPayload(payload, { isUpdate: true });
  const nextStart = updates.startDate || existing.startDate;
  const nextEnd = updates.endDate || existing.endDate;

  if (nextEnd < nextStart) {
    throw new AppError('End date must be on or after the start date.', 400, {
      endDate: 'End date must be on or after the start date.',
    });
  }

  Object.assign(existing, updates);
  await existing.save();

  return getCampaignById(existing._id);
};

const deleteCampaign = async (campaignId, { archive = false } = {}) => {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new AppError('Campaign not found.', 404);
  }

  if (archive) {
    campaign.isArchived = true;
    await campaign.save();
    return { archived: true, campaign: campaign.toJSON() };
  }

  await Promise.all([
    CampaignAccount.deleteMany({ campaignId }),
    Campaign.findByIdAndDelete(campaignId),
  ]);

  return { archived: false, campaign: campaign.toJSON() };
};

const removeCompanyFromCampaign = async (campaignId, companyId) => {
  const deleted = await CampaignAccount.findOneAndDelete({ campaignId, companyId });
  if (!deleted) {
    throw new AppError('Company is not associated with this campaign.', 404);
  }
  return getCampaignById(campaignId);
};

const updateCampaignAccountEngagement = async (campaignId, companyId, payload) => {
  const account = await CampaignAccount.findOne({ campaignId, companyId });
  if (!account) {
    throw new AppError('Company is not associated with this campaign.', 404);
  }

  if (payload.engagementStatus !== undefined) {
    if (!CAMPAIGN_ENGAGEMENT_STATUSES.includes(payload.engagementStatus)) {
      throw new AppError('Invalid engagement status.', 400);
    }
    account.engagementStatus = payload.engagementStatus;
  }

  if (payload.enquiriesCount !== undefined) {
    const val = Number(payload.enquiriesCount);
    if (!Number.isFinite(val) || val < 0) {
      throw new AppError('Enquiries count must be non-negative.', 400);
    }
    account.enquiriesCount = Math.floor(val);
  }

  await account.save();
  return getCampaignById(campaignId);
};

module.exports = {
  matchTargetCompanies,
  listCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  associateCompanies,
  removeCompanyFromCampaign,
  updateCampaignAccountEngagement,
};

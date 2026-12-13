const Company = require('../models/Company');
const User = require('../models/User');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const CampaignAccount = require('../models/CampaignAccount');
const AppError = require('../utils/AppError');
const { COMPANY_SIZES, COMPANY_STATUSES, INTENT_LEVELS, ROLES } = require('../utils/constants');
const { buildPagination, buildSort, escapeRegex, isValidObjectId } = require('../utils/queryHelpers');

const validateAssignedUser = async (assignedTo) => {
  if (!assignedTo) {
    return null;
  }
  if (!isValidObjectId(assignedTo)) {
    throw new AppError('Invalid assigned user ID.', 400);
  }
  const user = await User.findById(assignedTo).select('_id role isActive');
  if (!user || !user.isActive) {
    throw new AppError('Assigned user was not found or is inactive.', 404);
  }
  return user._id;
};

const listCompanies = async (query = {}, currentUser) => {
  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (currentUser.role === ROLES.SALES_REP) {
    filter.assignedTo = currentUser._id;
  } else if (query.assignedTo && isValidObjectId(query.assignedTo)) {
    filter.assignedTo = query.assignedTo;
  }

  if (query.status && COMPANY_STATUSES.includes(query.status)) {
    filter.status = query.status;
  } else if (query.includeArchived !== 'true') {
    filter.status = { $ne: 'archived' };
  }

  if (query.size && COMPANY_SIZES.includes(query.size)) {
    filter.size = query.size;
  }

  if (query.intentLevel && INTENT_LEVELS.includes(query.intentLevel)) {
    filter.intentLevel = query.intentLevel;
  }

  if (query.minIntentScore !== undefined && query.minIntentScore !== '') {
    const minScore = Number(query.minIntentScore);
    if (Number.isFinite(minScore)) {
      filter.intentScore = { $gte: minScore };
    }
  }

  if (query.industry) {
    filter.industry = new RegExp(escapeRegex(String(query.industry).trim()), 'i');
  }

  if (query.location) {
    filter.location = new RegExp(escapeRegex(String(query.location).trim()), 'i');
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [
      { name: regex },
      { domain: regex },
      { industry: regex },
      { location: regex },
    ];
  }

  const sort = buildSort(
    query.sortBy,
    query.sortOrder,
    ['intentScore', 'annualRevenue', 'name', 'createdAt', 'lastActivityAt'],
    'createdAt'
  );

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Company.countDocuments(filter),
  ]);

  return {
    companies,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const listPublicDemoCompanies = async () => {
  return Company.find({ status: 'active' })
    .select('_id name domain industry location')
    .sort({ name: 1 })
    .limit(50);
};

const getCompanyById = async (companyId, currentUser) => {
  const company = await Company.findById(companyId)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');

  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(company.assignedTo?._id || company.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You can only view companies assigned to you.', 403);
  }

  const [contacts, leads, recentActivities] = await Promise.all([
    Contact.find({ company: company._id }).sort({ isPrimary: -1, createdAt: -1 }),
    Lead.find({ company: company._id })
      .populate('assignedTo', 'name email')
      .populate('contact', 'firstName lastName email')
      .sort({ createdAt: -1 }),
    Activity.find({ company: company._id }).sort({ createdAt: -1 }).limit(20),
  ]);

  return {
    company,
    contacts,
    leads,
    recentActivities,
  };
};

const createCompany = async (payload, currentUser) => {
  const assignedTo = await validateAssignedUser(payload.assignedTo);

  const company = await Company.create({
    name: payload.name,
    domain: payload.domain || '',
    industry: payload.industry,
    location: payload.location,
    size: payload.size || '11-50',
    annualRevenue: Number(payload.annualRevenue) || 0,
    status: payload.status || 'active',
    assignedTo,
    createdBy: currentUser._id,
    notes: payload.notes || '',
  });

  return Company.findById(company._id)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');
};

const updateCompany = async (companyId, payload) => {
  const company = await Company.findById(companyId);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  const updatableFields = ['name', 'domain', 'industry', 'location', 'size', 'annualRevenue', 'status', 'notes'];
  updatableFields.forEach((field) => {
    if (payload[field] !== undefined) {
      company[field] = field === 'annualRevenue' ? Number(payload[field]) || 0 : payload[field];
    }
  });

  if (payload.assignedTo !== undefined) {
    company.assignedTo = payload.assignedTo ? await validateAssignedUser(payload.assignedTo) : null;
  }

  await company.save();

  return Company.findById(company._id)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email');
};

const deleteOrArchiveCompany = async (companyId, hardDelete = false) => {
  const company = await Company.findById(companyId);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  if (hardDelete) {
    await Promise.all([
      Contact.deleteMany({ company: company._id }),
      Lead.deleteMany({ company: company._id }),
      Activity.deleteMany({ company: company._id }),
      CampaignAccount.deleteMany({ company: company._id }),
    ]);
    await company.deleteOne();
    return { deleted: true, archived: false };
  }

  company.status = 'archived';
  await company.save();
  return { deleted: false, archived: true, company };
};

module.exports = {
  listCompanies,
  listPublicDemoCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteOrArchiveCompany,
};

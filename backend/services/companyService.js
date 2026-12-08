const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const CampaignAccount = require('../models/CampaignAccount');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const {
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_CLASSIFICATIONS,
  USER_ROLES,
} = require('../utils/constants');
const {
  escapeRegex,
  parsePagination,
  buildPaginationMeta,
} = require('../utils/queryHelpers');
const { calculateScoreBreakdown } = require('./intentScoringService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INTENT_FILTER_MAP = {
  low: INTENT_CLASSIFICATIONS.LOW,
  'low intent': INTENT_CLASSIFICATIONS.LOW,
  medium: INTENT_CLASSIFICATIONS.MEDIUM,
  'medium intent': INTENT_CLASSIFICATIONS.MEDIUM,
  high: INTENT_CLASSIFICATIONS.HIGH,
  'high intent': INTENT_CLASSIFICATIONS.HIGH,
};

const normalizeIntentFilter = (value) => {
  if (!value || typeof value !== 'string') return '';
  return INTENT_FILTER_MAP[value.trim().toLowerCase()] || '';
};

const validateCompanyPayload = async (payload, { isUpdate = false } = {}) => {
  const fieldErrors = {};
  const data = {};

  if (!isUpdate || payload.companyName !== undefined) {
    const name = typeof payload.companyName === 'string' ? payload.companyName.trim() : '';
    if (!name || name.length < 2) {
      fieldErrors.companyName = 'Company name must be at least 2 characters.';
    } else if (name.length > 140) {
      fieldErrors.companyName = 'Company name must not exceed 140 characters.';
    } else {
      data.companyName = name;
    }
  }

  if (payload.website !== undefined) {
    const website = typeof payload.website === 'string' ? payload.website.trim() : '';
    if (website && !/^(https?:\/\/)?[^\s.]+\.[^\s]+/i.test(website)) {
      fieldErrors.website = 'Enter a valid website URL (e.g., https://example.com).';
    } else {
      data.website = website;
    }
  }

  if (!isUpdate || payload.industry !== undefined) {
    const industry = typeof payload.industry === 'string' ? payload.industry.trim() : '';
    if (!industry) {
      fieldErrors.industry = 'Industry is required.';
    } else {
      data.industry = industry;
    }
  }

  if (!isUpdate || payload.location !== undefined) {
    const location = typeof payload.location === 'string' ? payload.location.trim() : '';
    if (!location) {
      fieldErrors.location = 'Location is required.';
    } else {
      data.location = location;
    }
  }

  if (payload.country !== undefined) {
    data.country = typeof payload.country === 'string' ? payload.country.trim() : '';
  }

  if (payload.description !== undefined) {
    data.description = typeof payload.description === 'string' ? payload.description.trim() : '';
  }

  if (payload.phone !== undefined) {
    data.phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  }

  if (payload.email !== undefined) {
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (email && !EMAIL_REGEX.test(email)) {
      fieldErrors.email = 'Please provide a valid company email address.';
    } else {
      data.email = email;
    }
  }

  if (payload.companySize !== undefined) {
    if (!COMPANY_SIZES.includes(payload.companySize)) {
      fieldErrors.companySize = 'Company size must be Small, Medium, or Large.';
    } else {
      data.companySize = payload.companySize;
    }
  }

  if (payload.status !== undefined) {
    if (!COMPANY_STATUSES.includes(payload.status)) {
      fieldErrors.status = 'Status must be Prospect, Customer, or Inactive.';
    } else {
      data.status = payload.status;
    }
  }

  if (payload.employeeCount !== undefined && payload.employeeCount !== '') {
    const count = Number(payload.employeeCount);
    if (!Number.isFinite(count) || count < 0) {
      fieldErrors.employeeCount = 'Employee count must be a non-negative number.';
    } else {
      data.employeeCount = Math.floor(count);
    }
  }

  if (payload.annualRevenue !== undefined && payload.annualRevenue !== '') {
    const revenue = Number(payload.annualRevenue);
    if (!Number.isFinite(revenue) || revenue < 0) {
      fieldErrors.annualRevenue = 'Annual revenue must be a non-negative number.';
    } else {
      data.annualRevenue = revenue;
    }
  }

  if (payload.assignedTo !== undefined) {
    if (!payload.assignedTo) {
      data.assignedTo = null;
    } else {
      const assignedUser = await User.findById(payload.assignedTo).select('_id isActive').lean();
      if (!assignedUser) {
        fieldErrors.assignedTo = 'Assigned user does not exist.';
      } else {
        data.assignedTo = assignedUser._id;
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Company validation failed.', 400, fieldErrors);
  }

  return data;
};

const assertCompanyAccess = (company, requester) => {
  if (requester.role !== USER_ROLES.SALES_REPRESENTATIVE) {
    return;
  }
  const assignedId = company.assignedTo?._id
    ? company.assignedTo._id.toString()
    : company.assignedTo?.toString();
  const createdId = company.createdBy?._id
    ? company.createdBy._id.toString()
    : company.createdBy?.toString();

  if (assignedId !== requester.id && createdId !== requester.id) {
    throw new AppError('Access denied: this company is not assigned to you.', 403);
  }
};

const listCompanies = async (query, requester) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
  const filter = {};

  if (query.includeArchived !== 'true') {
    filter.isArchived = { $ne: true };
  }

  if (requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
    filter.$or = [{ assignedTo: requester.id }, { createdBy: requester.id }];
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.companyName = regex;
  }

  if (query.industry && typeof query.industry === 'string' && query.industry.trim()) {
    filter.industry = new RegExp(escapeRegex(query.industry), 'i');
  }

  if (query.location && typeof query.location === 'string' && query.location.trim()) {
    const locRegex = new RegExp(escapeRegex(query.location), 'i');
    const locationOr = [{ location: locRegex }, { country: locRegex }];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: locationOr }];
      delete filter.$or;
    } else {
      filter.$or = locationOr;
    }
  }

  if (query.companySize && COMPANY_SIZES.includes(query.companySize)) {
    filter.companySize = query.companySize;
  }

  if (query.status && COMPANY_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  const intentFilter = normalizeIntentFilter(query.intentClassification || query.intent);
  if (intentFilter) {
    filter.intentClassification = intentFilter;
  }

  const allowedSortFields = new Set(['intentScore', 'annualRevenue', 'createdAt', 'companyName']);
  const sortBy = allowedSortFields.has(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: sortOrder, _id: -1 };

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Company.countDocuments(filter),
  ]);

  return {
    companies,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

const getCompanyById = async (companyId, requester) => {
  const company = await Company.findById(companyId)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .lean();

  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  assertCompanyAccess(company, requester);

  const leadFilter = { companyId };
  if (requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
    leadFilter.assignedTo = requester.id;
  }

  const [contacts, leads, activities, campaignLinks] = await Promise.all([
    Contact.find({ companyId }).sort({ createdAt: -1 }).lean(),
    Lead.find(leadFilter)
      .populate('contactId', 'firstName lastName email designation')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .lean(),
    Activity.find({ companyId }).sort({ timestamp: -1 }).limit(100).lean(),
    CampaignAccount.find({ companyId })
      .populate('campaignId', 'campaignName status startDate endDate targetIndustry')
      .sort({ addedAt: -1 })
      .lean(),
  ]);

  const intentSummary = calculateScoreBreakdown(activities);

  return {
    company,
    contacts,
    leads,
    activities,
    campaigns: campaignLinks,
    intentSummary,
  };
};

const createCompany = async (payload, requester) => {
  const data = await validateCompanyPayload(payload, { isUpdate: false });
  const company = await Company.create({
    ...data,
    createdBy: requester.id,
    intentScore: 0,
    intentClassification: INTENT_CLASSIFICATIONS.LOW,
  });

  return Company.findById(company._id)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .lean();
};

const updateCompany = async (companyId, payload, requester) => {
  const existing = await Company.findById(companyId);
  if (!existing) {
    throw new AppError('Company not found.', 404);
  }

  assertCompanyAccess(existing, requester);

  const updates = await validateCompanyPayload(payload, { isUpdate: true });
  Object.assign(existing, updates);
  await existing.save();

  return Company.findById(existing._id)
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .lean();
};

const deleteCompany = async (companyId, { archive = false } = {}) => {
  const company = await Company.findById(companyId);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  if (archive) {
    company.isArchived = true;
    company.status = 'Inactive';
    await company.save();
    return { archived: true, company: company.toJSON() };
  }

  await Promise.all([
    Contact.deleteMany({ companyId }),
    Lead.deleteMany({ companyId }),
    Activity.deleteMany({ companyId }),
    CampaignAccount.deleteMany({ companyId }),
    Company.findByIdAndDelete(companyId),
  ]);

  return { archived: false, company: company.toJSON() };
};

module.exports = {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  assertCompanyAccess,
};

const Activity = require('../models/Activity');
const Company = require('../models/Company');
const AppError = require('../utils/AppError');
const { ACTIVITY_TYPES, ROLES } = require('../utils/constants');
const { buildPagination, isValidObjectId } = require('../utils/queryHelpers');
const { calculateUpdatedIntent } = require('./intentScoringService');
const { createNotification, notifyRoles } = require('./notificationService');

const trackActivity = async ({ companyId, sessionId, eventType, pageUrl, metadata = {} }) => {
  if (!companyId || !isValidObjectId(companyId)) {
    throw new AppError('A valid company ID is required to track visitor activity.', 400);
  }

  if (!sessionId || !String(sessionId).trim()) {
    throw new AppError('A session ID is required to prevent duplicate scoring.', 400);
  }

  if (!eventType || !ACTIVITY_TYPES.includes(eventType)) {
    throw new AppError(`Invalid event type. Allowed values: ${ACTIVITY_TYPES.join(', ')}`, 400);
  }

  const company = await Company.findById(companyId);
  if (!company || company.status === 'archived') {
    throw new AppError('Company not found or inactive.', 404);
  }

  const normalizedSessionId = String(sessionId).trim();

  const existingEvent = await Activity.findOne({
    company: company._id,
    sessionId: normalizedSessionId,
    eventType,
  });

  if (existingEvent) {
    return {
      recorded: false,
      duplicate: true,
      activity: existingEvent,
      company: {
        _id: company._id,
        name: company.name,
        intentScore: company.intentScore,
        intentLevel: company.intentLevel,
      },
    };
  }

  const scoring = calculateUpdatedIntent(company.intentScore, eventType);
  const previousLevel = company.intentLevel;

  let activity;
  try {
    activity = await Activity.create({
      company: company._id,
      sessionId: normalizedSessionId,
      eventType,
      pageUrl: pageUrl ? String(pageUrl).trim() : '/demo',
      scoreAwarded: scoring.eventScore,
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
    });
  } catch (err) {
    if (err.code === 11000) {
      const duplicateDoc = await Activity.findOne({
        company: company._id,
        sessionId: normalizedSessionId,
        eventType,
      });
      return {
        recorded: false,
        duplicate: true,
        activity: duplicateDoc,
        company: {
          _id: company._id,
          name: company.name,
          intentScore: company.intentScore,
          intentLevel: company.intentLevel,
        },
      };
    }
    throw err;
  }

  company.intentScore = scoring.nextScore;
  company.intentLevel = scoring.nextLevel;
  company.lastActivityAt = new Date();
  await company.save();

  if (previousLevel !== 'High' && scoring.nextLevel === 'High') {
    await notifyRoles([ROLES.ADMIN, ROLES.SALES_MANAGER], {
      type: 'high_intent_company',
      title: 'High-Intent Jewellery Account Detected',
      message: `${company.name} reached an intent score of ${scoring.nextScore}/100 (High Intent).`,
      relatedModel: 'Company',
      relatedId: company._id,
    });

    if (company.assignedTo) {
      await createNotification({
        user: company.assignedTo,
        type: 'high_intent_company',
        title: 'High-Intent Alert on Your Account',
        message: `${company.name} reached High Intent (${scoring.nextScore}/100).`,
        relatedModel: 'Company',
        relatedId: company._id,
      });
    }
  }

  if (eventType === 'contact_form_submission') {
    await notifyRoles([ROLES.ADMIN, ROLES.SALES_MANAGER], {
      type: 'contact_inquiry',
      title: 'Demo ERP Contact Inquiry Submitted',
      message: `${company.name} submitted an ERP inquiry (+${scoring.eventScore} intent points).`,
      relatedModel: 'Company',
      relatedId: company._id,
    });

    if (company.assignedTo) {
      await createNotification({
        user: company.assignedTo,
        type: 'contact_inquiry',
        title: 'Assigned Company Requested ERP Demo',
        message: `${company.name} submitted the ERP contact form.`,
        relatedModel: 'Company',
        relatedId: company._id,
      });
    }
  }

  return {
    recorded: true,
    duplicate: false,
    activity,
    company: {
      _id: company._id,
      name: company.name,
      intentScore: company.intentScore,
      intentLevel: company.intentLevel,
    },
  };
};

const getCompanyActivities = async (companyId, query = {}, currentUser) => {
  const company = await Company.findById(companyId);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(company.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You can only view activity timelines for companies assigned to you.', 403);
  }

  const { page, limit, skip } = buildPagination(query, 100);
  const filter = { company: company._id };

  if (query.eventType && ACTIVITY_TYPES.includes(query.eventType)) {
    filter.eventType = query.eventType;
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Activity.countDocuments(filter),
  ]);

  return {
    company: {
      _id: company._id,
      name: company.name,
      intentScore: company.intentScore,
      intentLevel: company.intentLevel,
      lastActivityAt: company.lastActivityAt,
    },
    activities,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const listRecentActivities = async (query = {}, currentUser) => {
  const { page, limit, skip } = buildPagination(query, 50);
  const filter = {};

  if (currentUser.role === ROLES.SALES_REP) {
    const assignedCompanies = await Company.find({ assignedTo: currentUser._id }).select('_id');
    filter.company = { $in: assignedCompanies.map((c) => c._id) };
  }

  if (query.eventType && ACTIVITY_TYPES.includes(query.eventType)) {
    filter.eventType = query.eventType;
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('company', 'name industry location intentScore intentLevel')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Activity.countDocuments(filter),
  ]);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

module.exports = {
  trackActivity,
  getCompanyActivities,
  listRecentActivities,
};

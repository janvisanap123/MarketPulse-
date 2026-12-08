const mongoose = require('mongoose');
const Activity = require('../models/Activity');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const CampaignAccount = require('../models/CampaignAccount');
const AppError = require('../utils/AppError');
const {
  ACTIVITY_TYPES,
  ALL_ACTIVITY_TYPES,
  USER_ROLES,
} = require('../utils/constants');
const {
  parsePagination,
  buildPaginationMeta,
} = require('../utils/queryHelpers');
const {
  getPointsForEvent,
  recalculateCompanyIntent,
  calculateScoreBreakdown,
} = require('./intentScoringService');

const buildDedupKey = ({ companyId, visitorId, sessionId, eventType, visitedPage }) => {
  const actor = companyId ? String(companyId) : String(visitorId || 'anonymous');
  return `${actor}::${String(sessionId).trim()}::${eventType}::${String(visitedPage).trim()}`;
};

const listDemoCompanies = async () => {
  return Company.find({ isArchived: { $ne: true } })
    .select('companyName industry location country companySize intentScore intentClassification')
    .sort({ companyName: 1 })
    .limit(100)
    .lean();
};

const listActivities = async (query, requester) => {
  const { page, limit, skip } = parsePagination(query, 20, 100);
  const filter = {};

  if (query.companyId) {
    if (!mongoose.Types.ObjectId.isValid(query.companyId)) {
      throw new AppError('Invalid companyId query parameter.', 400);
    }
    filter.companyId = query.companyId;
  }

  if (requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
    const repCompanies = await Company.find({
      $or: [{ assignedTo: requester.id }, { createdBy: requester.id }],
    })
      .select('_id')
      .lean();
    const allowedIds = repCompanies.map((c) => c._id.toString());

    if (filter.companyId) {
      if (!allowedIds.includes(String(filter.companyId))) {
        return { activities: [], pagination: buildPaginationMeta(0, page, limit) };
      }
    } else {
      filter.companyId = { $in: allowedIds };
    }
  }

  if (query.eventType && ALL_ACTIVITY_TYPES.includes(query.eventType)) {
    filter.eventType = query.eventType;
  }

  if (query.sessionId && typeof query.sessionId === 'string' && query.sessionId.trim()) {
    filter.sessionId = query.sessionId.trim();
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('companyId', 'companyName industry location intentScore intentClassification')
      .sort({ timestamp: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Activity.countDocuments(filter),
  ]);

  return {
    activities,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

const createActivitySafely = async (docData) => {
  try {
    const created = await Activity.create(docData);
    return { created, duplicate: false };
  } catch (err) {
    if (err.code === 11000 && docData.dedupKey) {
      const existing = await Activity.findOne({ dedupKey: docData.dedupKey }).lean();
      return { created: existing, duplicate: true };
    }
    throw err;
  }
};

const handleEnquirySideEffects = async ({ company, metadata = {}, createLead }) => {
  let createdLead = null;

  await CampaignAccount.updateMany(
    { companyId: company._id },
    {
      $inc: { enquiriesCount: 1 },
      $set: { engagementStatus: 'Enquired' },
    }
  );

  if (!createLead) {
    return null;
  }

  let contactId = null;
  const contactEmail = typeof metadata.email === 'string' ? metadata.email.trim().toLowerCase() : '';
  const contactName = typeof metadata.name === 'string' ? metadata.name.trim() : '';

  if (contactEmail) {
    let contact = await Contact.findOne({ companyId: company._id, email: contactEmail }).lean();
    if (!contact && contactName) {
      const parts = contactName.split(/\s+/);
      const firstName = parts[0] || 'Website';
      const lastName = parts.slice(1).join(' ') || 'Enquiry';
      contact = await Contact.create({
        firstName,
        lastName,
        email: contactEmail,
        phone: typeof metadata.phone === 'string' ? metadata.phone.trim() : '',
        designation: typeof metadata.designation === 'string' ? metadata.designation.trim() : 'Website Enquiry',
        companyId: company._id,
        createdBy: company.createdBy,
      });
    }
    if (contact) {
      contactId = contact._id;
    }
  }

  const noteText = metadata.message
    ? `Demo website enquiry: ${String(metadata.message).trim()}`
    : 'Enquiry submitted via Demonstration ERP Website.';

  createdLead = await Lead.create({
    title: metadata.leadTitle
      ? String(metadata.leadTitle).trim()
      : `${company.companyName} - Jewellery ERP Enquiry`,
    companyId: company._id,
    contactId,
    assignedTo: company.assignedTo || null,
    status: 'New',
    estimatedValue: Number(metadata.estimatedValue) > 0 ? Number(metadata.estimatedValue) : 0,
    notes: [
      {
        text: noteText,
        createdBy: company.createdBy || null,
        createdAt: new Date(),
      },
    ],
    createdBy: company.createdBy || null,
  });

  return createdLead;
};

const recordActivity = async (payload) => {
  const fieldErrors = {};

  const eventType = typeof payload.eventType === 'string' ? payload.eventType.trim() : '';
  if (!ALL_ACTIVITY_TYPES.includes(eventType)) {
    fieldErrors.eventType = 'Invalid or unsupported activity event type.';
  }

  const visitedPage = typeof payload.visitedPage === 'string' ? payload.visitedPage.trim() : '';
  if (!visitedPage) {
    fieldErrors.visitedPage = 'Visited page is required.';
  }

  const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
  if (!sessionId) {
    fieldErrors.sessionId = 'Session identifier is required.';
  }

  const rawCompanyId = payload.companyId ? String(payload.companyId).trim() : '';
  const visitorId = typeof payload.visitorId === 'string' ? payload.visitorId.trim() : '';

  if (!rawCompanyId && !visitorId) {
    fieldErrors.companyId = 'Either companyId or visitorId is required.';
  } else if (rawCompanyId && !mongoose.Types.ObjectId.isValid(rawCompanyId)) {
    fieldErrors.companyId = 'Invalid companyId format.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Activity validation failed.', 400, fieldErrors);
  }

  let company = null;
  if (rawCompanyId) {
    company = await Company.findById(rawCompanyId);
    if (!company) {
      throw new AppError('Associated company not found.', 404, {
        companyId: 'Associated company not found.',
      });
    }
  }

  const dedupKey = buildDedupKey({
    companyId: rawCompanyId || null,
    visitorId,
    sessionId,
    eventType,
    visitedPage,
  });

  const existingDuplicate = await Activity.findOne({ dedupKey }).lean();
  if (existingDuplicate) {
    let companyIntent = null;
    if (company) {
      const allActivities = await Activity.find({ companyId: company._id }).lean();
      companyIntent = calculateScoreBreakdown(allActivities);
    }
    return {
      duplicate: true,
      activity: existingDuplicate,
      repeatedVisitRecorded: false,
      createdLead: null,
      companyIntent,
    };
  }

  const timestamp = payload.timestamp ? new Date(payload.timestamp) : new Date();
  const validTimestamp = Number.isNaN(timestamp.getTime()) ? new Date() : timestamp;

  const { created: activity, duplicate } = await createActivitySafely({
    companyId: rawCompanyId || null,
    visitorId,
    eventType,
    visitedPage,
    sessionId,
    metadata: payload.metadata && typeof payload.metadata === 'object' ? payload.metadata : {},
    pointsAwarded: getPointsForEvent(eventType),
    dedupKey,
    timestamp: validTimestamp,
  });

  if (duplicate) {
    let companyIntent = null;
    if (company) {
      const allActivities = await Activity.find({ companyId: company._id }).lean();
      companyIntent = calculateScoreBreakdown(allActivities);
    }
    return {
      duplicate: true,
      activity,
      repeatedVisitRecorded: false,
      createdLead: null,
      companyIntent,
    };
  }

  let repeatedVisitRecorded = false;
  if (company && eventType !== ACTIVITY_TYPES.REPEATED_VISIT) {
    const hasPriorSession = await Activity.exists({
      companyId: company._id,
      sessionId: { $ne: sessionId },
    });

    if (hasPriorSession) {
      const repeatedKey = buildDedupKey({
        companyId: company._id,
        visitorId,
        sessionId,
        eventType: ACTIVITY_TYPES.REPEATED_VISIT,
        visitedPage: '/demo',
      });

      const repeatedResult = await createActivitySafely({
        companyId: company._id,
        visitorId,
        eventType: ACTIVITY_TYPES.REPEATED_VISIT,
        visitedPage: '/demo',
        sessionId,
        metadata: { reason: 'Returning visitor in a new session' },
        pointsAwarded: getPointsForEvent(ACTIVITY_TYPES.REPEATED_VISIT),
        dedupKey: repeatedKey,
        timestamp: validTimestamp,
      });

      repeatedVisitRecorded = !repeatedResult.duplicate;
    }
  }

  let createdLead = null;
  if (company && eventType === ACTIVITY_TYPES.CONTACT_SUBMISSION) {
    createdLead = await handleEnquirySideEffects({
      company,
      metadata: payload.metadata,
      createLead: Boolean(payload.createLead),
    });
  }

  const companyIntent = company ? await recalculateCompanyIntent(company._id) : null;

  return {
    duplicate: false,
    activity: activity.toJSON ? activity.toJSON() : activity,
    repeatedVisitRecorded,
    createdLead,
    companyIntent,
  };
};

module.exports = {
  listDemoCompanies,
  listActivities,
  recordActivity,
};

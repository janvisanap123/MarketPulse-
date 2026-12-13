const Lead = require('../models/Lead');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { LEAD_STAGES, ROLES } = require('../utils/constants');
const { buildPagination, buildSort, escapeRegex, isValidObjectId } = require('../utils/queryHelpers');
const { createNotification, notifyRoles } = require('./notificationService');

const validateReferences = async ({ companyId, contactId, assignedToId }) => {
  if (companyId !== undefined) {
    if (!isValidObjectId(companyId)) {
      throw new AppError('Invalid company ID.', 400);
    }
    const company = await Company.findById(companyId);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }
  }

  if (contactId) {
    if (!isValidObjectId(contactId)) {
      throw new AppError('Invalid contact ID.', 400);
    }
    const contact = await Contact.findById(contactId);
    if (!contact) {
      throw new AppError('Contact not found.', 404);
    }
    if (companyId && String(contact.company) !== String(companyId)) {
      throw new AppError('Selected contact does not belong to the chosen company.', 400);
    }
  }

  if (assignedToId) {
    if (!isValidObjectId(assignedToId)) {
      throw new AppError('Invalid assignee ID.', 400);
    }
    const assignee = await User.findById(assignedToId).select('_id isActive name');
    if (!assignee || !assignee.isActive) {
      throw new AppError('Assigned sales user was not found or is inactive.', 404);
    }
  }
};

const listLeads = async (query = {}, currentUser) => {
  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (currentUser.role === ROLES.SALES_REP) {
    filter.assignedTo = currentUser._id;
  } else if (query.assignedTo && isValidObjectId(query.assignedTo)) {
    filter.assignedTo = query.assignedTo;
  }

  if (query.company && isValidObjectId(query.company)) {
    filter.company = query.company;
  }

  if (query.stage && LEAD_STAGES.includes(query.stage)) {
    filter.stage = query.stage;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ title: regex }, { source: regex }];
  }

  const sort = buildSort(
    query.sortBy,
    query.sortOrder,
    ['createdAt', 'estimatedValue', 'followUpDate', 'stage'],
    'createdAt'
  );

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate('company', 'name industry location intentScore intentLevel')
      .populate('contact', 'firstName lastName email phone designation')
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  return {
    leads,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getLeadById = async (leadId, currentUser) => {
  const lead = await Lead.findById(leadId)
    .populate('company', 'name domain industry location intentScore intentLevel')
    .populate('contact', 'firstName lastName email phone designation')
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .populate('notes.createdBy', 'name email role');

  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(lead.assignedTo?._id || lead.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You can only view leads assigned to you.', 403);
  }

  return lead;
};

const createLead = async (payload, currentUser) => {
  const assignedTo =
    currentUser.role === ROLES.SALES_REP ? currentUser._id : payload.assignedTo || null;

  await validateReferences({
    companyId: payload.company,
    contactId: payload.contact || null,
    assignedToId: assignedTo,
  });

  const stage = payload.stage || 'New';
  const convertedAt = stage === 'Converted' ? new Date() : null;

  const lead = await Lead.create({
    title: payload.title,
    company: payload.company,
    contact: payload.contact || null,
    assignedTo,
    stage,
    estimatedValue: Number(payload.estimatedValue) || 0,
    source: payload.source || 'Website Tracking',
    followUpDate: payload.followUpDate || null,
    convertedAt,
    notes: payload.initialNote
      ? [{ text: String(payload.initialNote).trim(), createdBy: currentUser._id }]
      : [],
    createdBy: currentUser._id,
  });

  if (assignedTo && String(assignedTo) !== String(currentUser._id)) {
    await createNotification({
      user: assignedTo,
      type: 'lead_assigned',
      title: 'New Lead Assigned',
      message: `You have been assigned the lead "${lead.title}".`,
      relatedModel: 'Lead',
      relatedId: lead._id,
    });
  }

  return getLeadById(lead._id, currentUser);
};

const updateLead = async (leadId, payload, currentUser) => {
  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  const isRep = currentUser.role === ROLES.SALES_REP;
  if (isRep && String(lead.assignedTo || '') !== String(currentUser._id)) {
    throw new AppError('You can only modify leads assigned to you.', 403);
  }

  if (isRep && payload.assignedTo !== undefined && String(payload.assignedTo) !== String(lead.assignedTo)) {
    throw new AppError('Only admins or sales managers can reassign leads.', 403);
  }

  await validateReferences({
    companyId: payload.company !== undefined ? payload.company : lead.company,
    contactId: payload.contact !== undefined ? payload.contact : lead.contact,
    assignedToId: payload.assignedTo !== undefined ? payload.assignedTo : null,
  });

  const previousAssignee = lead.assignedTo ? String(lead.assignedTo) : null;
  const previousStage = lead.stage;

  const updatableFields = ['title', 'company', 'contact', 'stage', 'estimatedValue', 'source', 'followUpDate'];
  updatableFields.forEach((field) => {
    if (payload[field] !== undefined) {
      if (field === 'estimatedValue') {
        lead.estimatedValue = Number(payload[field]) || 0;
      } else if (field === 'contact') {
        lead.contact = payload.contact || null;
      } else if (field === 'followUpDate') {
        lead.followUpDate = payload.followUpDate || null;
      } else {
        lead[field] = payload[field];
      }
    }
  });

  if (!isRep && payload.assignedTo !== undefined) {
    lead.assignedTo = payload.assignedTo || null;
  }

  if (lead.stage === 'Converted' && !lead.convertedAt) {
    lead.convertedAt = new Date();
  } else if (lead.stage !== 'Converted') {
    lead.convertedAt = null;
  }

  await lead.save();

  const newAssignee = lead.assignedTo ? String(lead.assignedTo) : null;
  if (newAssignee && newAssignee !== previousAssignee) {
    await createNotification({
      user: newAssignee,
      type: 'lead_assigned',
      title: 'Lead Assigned to You',
      message: `Lead "${lead.title}" is now assigned to you.`,
      relatedModel: 'Lead',
      relatedId: lead._id,
    });
  }

  if (previousStage !== lead.stage) {
    await notifyRoles([ROLES.ADMIN, ROLES.SALES_MANAGER], {
      type: 'lead_status_updated',
      title: 'Lead Stage Updated',
      message: `Lead "${lead.title}" moved from ${previousStage} to ${lead.stage}.`,
      relatedModel: 'Lead',
      relatedId: lead._id,
    });
  }

  return getLeadById(lead._id, currentUser);
};

const addLeadNote = async (leadId, text, currentUser) => {
  if (!text || !String(text).trim()) {
    throw new AppError('Note text is required.', 400);
  }

  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(lead.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You can only add notes to leads assigned to you.', 403);
  }

  lead.notes.push({
    text: String(text).trim(),
    createdBy: currentUser._id,
    createdAt: new Date(),
  });

  await lead.save();
  return getLeadById(lead._id, currentUser);
};

const deleteLead = async (leadId) => {
  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }
  await lead.deleteOne();
  return { deleted: true };
};

module.exports = {
  listLeads,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  deleteLead,
};

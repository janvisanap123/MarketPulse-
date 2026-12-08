const mongoose = require('mongoose');
const Lead = require('../models/Lead');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const CampaignAccount = require('../models/CampaignAccount');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { LEAD_STATUSES, USER_ROLES } = require('../utils/constants');
const {
  escapeRegex,
  parsePagination,
  buildPaginationMeta,
} = require('../utils/queryHelpers');

const syncCampaignConversionsForCompany = async (companyId) => {
  if (!companyId) return;

  const convertedCount = await Lead.countDocuments({
    companyId,
    status: 'Converted',
  });

  const updates = {
    convertedLeadsCount: convertedCount,
  };
  if (convertedCount > 0) {
    updates.engagementStatus = 'Converted';
  }

  await CampaignAccount.updateMany({ companyId }, { $set: updates });
};

const assertLeadAccess = (lead, requester) => {
  if (requester.role !== USER_ROLES.SALES_REPRESENTATIVE) {
    return;
  }
  const assignedId = lead.assignedTo?._id
    ? lead.assignedTo._id.toString()
    : lead.assignedTo?.toString();
  if (assignedId !== requester.id) {
    throw new AppError('Access denied: you can only access leads assigned to you.', 403);
  }
};

const validateLeadPayload = async (payload, requester, { isUpdate = false, existingLead = null } = {}) => {
  const fieldErrors = {};
  const data = {};

  const rawTitle = payload.title !== undefined ? payload.title : payload.leadTitle;
  if (!isUpdate || rawTitle !== undefined) {
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    if (!title || title.length < 2) {
      fieldErrors.title = 'Lead title must be at least 2 characters.';
    } else if (title.length > 160) {
      fieldErrors.title = 'Lead title must not exceed 160 characters.';
    } else {
      data.title = title;
    }
  }

  if (!isUpdate || payload.companyId !== undefined) {
    const companyId = payload.companyId ? String(payload.companyId).trim() : '';
    if (!companyId) {
      fieldErrors.companyId = 'Company is required.';
    } else if (!mongoose.Types.ObjectId.isValid(companyId)) {
      fieldErrors.companyId = 'Invalid company identifier.';
    } else {
      data.companyId = companyId;
    }
  }

  if (payload.contactId !== undefined) {
    if (!payload.contactId) {
      data.contactId = null;
    } else if (!mongoose.Types.ObjectId.isValid(String(payload.contactId))) {
      fieldErrors.contactId = 'Invalid contact identifier.';
    } else {
      data.contactId = String(payload.contactId);
    }
  }

  if (payload.status !== undefined) {
    if (!LEAD_STATUSES.includes(payload.status)) {
      fieldErrors.status = 'Invalid lead status.';
    } else {
      data.status = payload.status;
    }
  }

  if (payload.estimatedValue !== undefined && payload.estimatedValue !== '') {
    const value = Number(payload.estimatedValue);
    if (!Number.isFinite(value) || value < 0) {
      fieldErrors.estimatedValue = 'Estimated value must be a non-negative number.';
    } else {
      data.estimatedValue = value;
    }
  }

  if (payload.followUpDate !== undefined) {
    if (!payload.followUpDate) {
      data.followUpDate = null;
    } else {
      const parsedDate = new Date(payload.followUpDate);
      if (Number.isNaN(parsedDate.getTime())) {
        fieldErrors.followUpDate = 'Please provide a valid follow-up date.';
      } else {
        data.followUpDate = parsedDate;
      }
    }
  }

  if (payload.assignedTo !== undefined) {
    if (requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
      const requestedId = payload.assignedTo ? String(payload.assignedTo) : requester.id;
      if (requestedId !== requester.id) {
        throw new AppError('Sales representatives cannot assign leads to other users.', 403);
      }
      data.assignedTo = requester.id;
    } else if (!payload.assignedTo) {
      data.assignedTo = null;
    } else if (!mongoose.Types.ObjectId.isValid(String(payload.assignedTo))) {
      fieldErrors.assignedTo = 'Invalid assigned user identifier.';
    } else {
      data.assignedTo = String(payload.assignedTo);
    }
  } else if (!isUpdate && requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
    data.assignedTo = requester.id;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Lead validation failed.', 400, fieldErrors);
  }

  const effectiveCompanyId = data.companyId || existingLead?.companyId?.toString();
  if (data.companyId) {
    const company = await Company.findById(data.companyId).lean();
    if (!company) {
      throw new AppError('Referenced company does not exist.', 404, {
        companyId: 'Referenced company does not exist.',
      });
    }
  }

  if (data.contactId) {
    const contact = await Contact.findById(data.contactId).lean();
    if (!contact) {
      throw new AppError('Referenced contact does not exist.', 404, {
        contactId: 'Referenced contact does not exist.',
      });
    }
    if (effectiveCompanyId && contact.companyId.toString() !== effectiveCompanyId) {
      throw new AppError('Selected contact does not belong to the selected company.', 400, {
        contactId: 'Contact must belong to the selected company.',
      });
    }
  }

  if (data.assignedTo) {
    const assignee = await User.findById(data.assignedTo).select('_id role isActive').lean();
    if (!assignee) {
      throw new AppError('Assigned representative not found.', 404, {
        assignedTo: 'Assigned representative not found.',
      });
    }
  }

  return data;
};

const populateLeadQuery = (query) =>
  query
    .populate('companyId', 'companyName industry location intentScore intentClassification')
    .populate('contactId', 'firstName lastName email phone designation')
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .populate('notes.createdBy', 'name email role');

const listLeads = async (query, requester) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
  const filter = {};

  if (requester.role === USER_ROLES.SALES_REPRESENTATIVE) {
    filter.assignedTo = requester.id;
  } else if (query.assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(query.assignedTo)) {
      throw new AppError('Invalid assignedTo filter.', 400);
    }
    filter.assignedTo = query.assignedTo;
  }

  if (query.status && LEAD_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.companyId) {
    if (!mongoose.Types.ObjectId.isValid(query.companyId)) {
      throw new AppError('Invalid companyId filter.', 400);
    }
    filter.companyId = query.companyId;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const matchingCompanies = await Company.find({ companyName: regex }).select('_id').lean();
    const companyIds = matchingCompanies.map((c) => c._id);
    filter.$or = [{ title: regex }, ...(companyIds.length ? [{ companyId: { $in: companyIds } }] : [])];
  }

  const allowedSort = new Set(['createdAt', 'estimatedValue', 'followUpDate', 'status']);
  const sortBy = allowedSort.has(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [leads, total] = await Promise.all([
    populateLeadQuery(Lead.find(filter))
      .sort({ [sortBy]: sortOrder, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Lead.countDocuments(filter),
  ]);

  return {
    leads,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

const getLeadById = async (leadId, requester) => {
  const lead = await populateLeadQuery(Lead.findById(leadId)).lean();
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }
  assertLeadAccess(lead, requester);
  return lead;
};

const createLead = async (payload, requester) => {
  const data = await validateLeadPayload(payload, requester, { isUpdate: false });

  const notes = [];
  if (typeof payload.initialNote === 'string' && payload.initialNote.trim()) {
    notes.push({
      text: payload.initialNote.trim(),
      createdBy: requester.id,
      createdAt: new Date(),
    });
  } else if (typeof payload.notes === 'string' && payload.notes.trim()) {
    notes.push({
      text: payload.notes.trim(),
      createdBy: requester.id,
      createdAt: new Date(),
    });
  }

  const lead = await Lead.create({
    ...data,
    notes,
    convertedAt: data.status === 'Converted' ? new Date() : null,
    createdBy: requester.id,
  });

  if (lead.status === 'Converted') {
    await syncCampaignConversionsForCompany(lead.companyId);
  }

  return populateLeadQuery(Lead.findById(lead._id)).lean();
};

const updateLead = async (leadId, payload, requester) => {
  const existing = await Lead.findById(leadId);
  if (!existing) {
    throw new AppError('Lead not found.', 404);
  }

  assertLeadAccess(existing, requester);

  const updates = await validateLeadPayload(payload, requester, {
    isUpdate: true,
    existingLead: existing,
  });

  const previousStatus = existing.status;
  Object.assign(existing, updates);

  if (updates.status !== undefined) {
    if (updates.status === 'Converted' && previousStatus !== 'Converted') {
      existing.convertedAt = new Date();
    } else if (updates.status !== 'Converted') {
      existing.convertedAt = null;
    }
  }

  await existing.save();

  if (previousStatus !== existing.status && (previousStatus === 'Converted' || existing.status === 'Converted')) {
    await syncCampaignConversionsForCompany(existing.companyId);
  }

  return populateLeadQuery(Lead.findById(existing._id)).lean();
};

const addLeadNote = async (leadId, { text }, requester) => {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) {
    throw new AppError('Note text is required.', 400, { text: 'Note text cannot be empty.' });
  }
  if (trimmed.length > 2000) {
    throw new AppError('Note must not exceed 2000 characters.', 400, {
      text: 'Note must not exceed 2000 characters.',
    });
  }

  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  assertLeadAccess(lead, requester);

  lead.notes.push({
    text: trimmed,
    createdBy: requester.id,
    createdAt: new Date(),
  });
  await lead.save();

  return populateLeadQuery(Lead.findById(lead._id)).lean();
};

const updateLeadNote = async (leadId, noteId, { text }, requester) => {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) {
    throw new AppError('Note text is required.', 400, { text: 'Note text cannot be empty.' });
  }

  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  assertLeadAccess(lead, requester);

  const note = lead.notes.id(noteId);
  if (!note) {
    throw new AppError('Note not found.', 404);
  }

  if (
    requester.role === USER_ROLES.SALES_REPRESENTATIVE &&
    note.createdBy &&
    note.createdBy.toString() !== requester.id
  ) {
    throw new AppError('You can only edit notes you created.', 403);
  }

  note.text = trimmed;
  note.updatedAt = new Date();
  await lead.save();

  return populateLeadQuery(Lead.findById(lead._id)).lean();
};

const deleteLeadNote = async (leadId, noteId, requester) => {
  const lead = await Lead.findById(leadId);
  if (!lead) {
    throw new AppError('Lead not found.', 404);
  }

  assertLeadAccess(lead, requester);

  const note = lead.notes.id(noteId);
  if (!note) {
    throw new AppError('Note not found.', 404);
  }

  if (
    requester.role === USER_ROLES.SALES_REPRESENTATIVE &&
    note.createdBy &&
    note.createdBy.toString() !== requester.id
  ) {
    throw new AppError('You can only delete notes you created.', 403);
  }

  note.deleteOne();
  await lead.save();

  return populateLeadQuery(Lead.findById(lead._id)).lean();
};

const deleteLead = async (leadId) => {
  const deleted = await Lead.findByIdAndDelete(leadId);
  if (!deleted) {
    throw new AppError('Lead not found.', 404);
  }

  if (deleted.status === 'Converted') {
    await syncCampaignConversionsForCompany(deleted.companyId);
  }

  return deleted.toJSON();
};

module.exports = {
  listLeads,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  updateLeadNote,
  deleteLeadNote,
  deleteLead,
};

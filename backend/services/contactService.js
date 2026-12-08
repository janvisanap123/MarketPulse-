const mongoose = require('mongoose');
const Contact = require('../models/Contact');
const Company = require('../models/Company');
const Lead = require('../models/Lead');
const AppError = require('../utils/AppError');
const { USER_ROLES } = require('../utils/constants');
const {
  escapeRegex,
  parsePagination,
  buildPaginationMeta,
} = require('../utils/queryHelpers');
const { assertCompanyAccess } = require('./companyService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateContactPayload = async (payload, { isUpdate = false } = {}) => {
  const fieldErrors = {};
  const data = {};

  if (!isUpdate || payload.firstName !== undefined) {
    const firstName = typeof payload.firstName === 'string' ? payload.firstName.trim() : '';
    if (!firstName) {
      fieldErrors.firstName = 'First name is required.';
    } else if (firstName.length > 60) {
      fieldErrors.firstName = 'First name must not exceed 60 characters.';
    } else {
      data.firstName = firstName;
    }
  }

  if (!isUpdate || payload.lastName !== undefined) {
    const lastName = typeof payload.lastName === 'string' ? payload.lastName.trim() : '';
    if (!lastName) {
      fieldErrors.lastName = 'Last name is required.';
    } else if (lastName.length > 60) {
      fieldErrors.lastName = 'Last name must not exceed 60 characters.';
    } else {
      data.lastName = lastName;
    }
  }

  if (!isUpdate || payload.email !== undefined) {
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!email || !EMAIL_REGEX.test(email)) {
      fieldErrors.email = 'Please provide a valid email address.';
    } else {
      data.email = email;
    }
  }

  if (payload.phone !== undefined) {
    data.phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  }

  if (payload.designation !== undefined) {
    data.designation = typeof payload.designation === 'string' ? payload.designation.trim() : '';
  }

  if (!isUpdate || payload.companyId !== undefined) {
    const companyId = payload.companyId ? String(payload.companyId).trim() : '';
    if (!companyId) {
      fieldErrors.companyId = 'Associated company is required.';
    } else if (!mongoose.Types.ObjectId.isValid(companyId)) {
      fieldErrors.companyId = 'Invalid company identifier format.';
    } else {
      data.companyId = companyId;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Contact validation failed.', 400, fieldErrors);
  }

  if (data.companyId) {
    const company = await Company.findById(data.companyId).lean();
    if (!company) {
      throw new AppError('Referenced company does not exist.', 404, {
        companyId: 'Referenced company does not exist.',
      });
    }
    return { data, company };
  }

  return { data, company: null };
};

const listContacts = async (query, requester) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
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
        return { contacts: [], pagination: buildPaginationMeta(0, page, limit) };
      }
    } else {
      filter.companyId = { $in: allowedIds };
    }
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { designation: regex },
    ];
  }

  if (query.designation && typeof query.designation === 'string' && query.designation.trim()) {
    filter.designation = new RegExp(escapeRegex(query.designation), 'i');
  }

  const [contacts, total] = await Promise.all([
    Contact.find(filter)
      .populate('companyId', 'companyName industry location companySize intentScore')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Contact.countDocuments(filter),
  ]);

  return {
    contacts,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

const getContactById = async (contactId, requester) => {
  const contact = await Contact.findById(contactId)
    .populate('companyId', 'companyName industry location assignedTo createdBy')
    .lean();

  if (!contact) {
    throw new AppError('Contact not found.', 404);
  }

  if (contact.companyId) {
    assertCompanyAccess(contact.companyId, requester);
  }

  return contact;
};

const createContact = async (payload, requester) => {
  const { data, company } = await validateContactPayload(payload, { isUpdate: false });
  assertCompanyAccess(company, requester);

  const duplicate = await Contact.findOne({
    companyId: data.companyId,
    email: data.email,
  }).lean();

  if (duplicate) {
    throw new AppError(
      'A contact with this email address already exists for the selected company.',
      409,
      { email: 'A contact with this email already exists for this company.' }
    );
  }

  const contact = await Contact.create({
    ...data,
    createdBy: requester.id,
  });

  return Contact.findById(contact._id)
    .populate('companyId', 'companyName industry location companySize')
    .lean();
};

const updateContact = async (contactId, payload, requester) => {
  const existing = await Contact.findById(contactId);
  if (!existing) {
    throw new AppError('Contact not found.', 404);
  }

  const currentCompany = await Company.findById(existing.companyId).lean();
  if (currentCompany) {
    assertCompanyAccess(currentCompany, requester);
  }

  const { data, company: targetCompany } = await validateContactPayload(payload, { isUpdate: true });
  if (targetCompany) {
    assertCompanyAccess(targetCompany, requester);
  }

  const nextCompanyId = data.companyId || existing.companyId;
  const nextEmail = data.email || existing.email;

  const duplicate = await Contact.findOne({
    companyId: nextCompanyId,
    email: nextEmail,
    _id: { $ne: contactId },
  }).lean();

  if (duplicate) {
    throw new AppError(
      'A contact with this email address already exists for the selected company.',
      409,
      { email: 'A contact with this email already exists for this company.' }
    );
  }

  Object.assign(existing, data);
  await existing.save();

  return Contact.findById(existing._id)
    .populate('companyId', 'companyName industry location companySize')
    .lean();
};

const deleteContact = async (contactId, requester) => {
  const contact = await Contact.findById(contactId);
  if (!contact) {
    throw new AppError('Contact not found.', 404);
  }

  const company = await Company.findById(contact.companyId).lean();
  if (company) {
    assertCompanyAccess(company, requester);
  }

  await Promise.all([
    Lead.updateMany({ contactId }, { $set: { contactId: null } }),
    Contact.findByIdAndDelete(contactId),
  ]);

  return contact.toJSON();
};

module.exports = {
  listContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};

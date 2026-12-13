const Contact = require('../models/Contact');
const Company = require('../models/Company');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { buildPagination, escapeRegex, isValidObjectId } = require('../utils/queryHelpers');

const ensureCompanyAccess = async (companyId, currentUser) => {
  if (!isValidObjectId(companyId)) {
    throw new AppError('Invalid company ID.', 400);
  }

  const company = await Company.findById(companyId);
  if (!company) {
    throw new AppError('Associated company not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(company.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You can only access contacts for companies assigned to you.', 403);
  }

  return company;
};

const listContacts = async (query = {}, currentUser) => {
  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (query.company) {
    if (!isValidObjectId(query.company)) {
      throw new AppError('Invalid company ID filter.', 400);
    }
    filter.company = query.company;
  }

  if (currentUser.role === ROLES.SALES_REP) {
    const assignedCompanies = await Company.find({ assignedTo: currentUser._id }).select('_id');
    const assignedIds = assignedCompanies.map((c) => c._id);

    if (filter.company) {
      const hasAccess = assignedIds.some((id) => String(id) === String(filter.company));
      if (!hasAccess) {
        return {
          contacts: [],
          pagination: { page, limit, total: 0, pages: 1 },
        };
      }
    } else {
      filter.company = { $in: assignedIds };
    }
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { designation: regex },
    ];
  }

  const [contacts, total] = await Promise.all([
    Contact.find(filter)
      .populate('company', 'name industry location intentLevel intentScore')
      .populate('createdBy', 'name email')
      .sort({ isPrimary: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Contact.countDocuments(filter),
  ]);

  return {
    contacts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getContactById = async (contactId, currentUser) => {
  const contact = await Contact.findById(contactId)
    .populate('company', 'name domain industry location assignedTo')
    .populate('createdBy', 'name email');

  if (!contact) {
    throw new AppError('Contact not found.', 404);
  }

  if (
    currentUser.role === ROLES.SALES_REP &&
    String(contact.company?.assignedTo || '') !== String(currentUser._id)
  ) {
    throw new AppError('You do not have permission to view this contact.', 403);
  }

  return contact;
};

const createContact = async (payload, currentUser) => {
  await ensureCompanyAccess(payload.company, currentUser);

  if (payload.isPrimary) {
    await Contact.updateMany({ company: payload.company, isPrimary: true }, { isPrimary: false });
  }

  const contact = await Contact.create({
    company: payload.company,
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    phone: payload.phone || '',
    designation: payload.designation || '',
    isPrimary: Boolean(payload.isPrimary),
    createdBy: currentUser._id,
  });

  return Contact.findById(contact._id)
    .populate('company', 'name industry location')
    .populate('createdBy', 'name email');
};

const updateContact = async (contactId, payload, currentUser) => {
  const contact = await Contact.findById(contactId);
  if (!contact) {
    throw new AppError('Contact not found.', 404);
  }

  const targetCompanyId = payload.company || contact.company;
  await ensureCompanyAccess(targetCompanyId, currentUser);

  if (payload.isPrimary) {
    await Contact.updateMany(
      { company: targetCompanyId, _id: { $ne: contact._id }, isPrimary: true },
      { isPrimary: false }
    );
  }

  const updatableFields = ['company', 'firstName', 'lastName', 'email', 'phone', 'designation', 'isPrimary'];
  updatableFields.forEach((field) => {
    if (payload[field] !== undefined) {
      contact[field] = payload[field];
    }
  });

  await contact.save();

  return Contact.findById(contact._id)
    .populate('company', 'name industry location')
    .populate('createdBy', 'name email');
};

const deleteContact = async (contactId, currentUser) => {
  const contact = await Contact.findById(contactId);
  if (!contact) {
    throw new AppError('Contact not found.', 404);
  }

  await ensureCompanyAccess(contact.company, currentUser);
  await contact.deleteOne();
  return { deleted: true };
};

module.exports = {
  listContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};

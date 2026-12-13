const asyncHandler = require('../utils/asyncHandler');
const contactService = require('../services/contactService');

const listContacts = asyncHandler(async (req, res) => {
  const result = await contactService.listContacts(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const getContactById = asyncHandler(async (req, res) => {
  const contact = await contactService.getContactById(req.params.id, req.user);
  res.status(200).json({
    status: 'success',
    data: { contact },
  });
});

const createContact = asyncHandler(async (req, res) => {
  const contact = await contactService.createContact(req.body, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Contact created successfully.',
    data: { contact },
  });
});

const updateContact = asyncHandler(async (req, res) => {
  const contact = await contactService.updateContact(req.params.id, req.body, req.user);
  res.status(200).json({
    status: 'success',
    message: 'Contact updated successfully.',
    data: { contact },
  });
});

const deleteContact = asyncHandler(async (req, res) => {
  await contactService.deleteContact(req.params.id, req.user);
  res.status(200).json({
    status: 'success',
    message: 'Contact deleted successfully.',
  });
});

module.exports = {
  listContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};

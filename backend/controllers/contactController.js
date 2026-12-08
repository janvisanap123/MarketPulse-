const asyncHandler = require('../utils/asyncHandler');
const contactService = require('../services/contactService');

const getContacts = asyncHandler(async (req, res) => {
  const result = await contactService.listContacts(req.query, req.user);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const getContactById = asyncHandler(async (req, res) => {
  const contact = await contactService.getContactById(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    contact,
  });
});

const createContact = asyncHandler(async (req, res) => {
  const contact = await contactService.createContact(req.body, req.user);
  return res.status(201).json({
    success: true,
    message: 'Contact added successfully.',
    contact,
  });
});

const updateContact = asyncHandler(async (req, res) => {
  const contact = await contactService.updateContact(req.params.id, req.body, req.user);
  return res.status(200).json({
    success: true,
    message: 'Contact updated successfully.',
    contact,
  });
});

const deleteContact = asyncHandler(async (req, res) => {
  const contact = await contactService.deleteContact(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    message: 'Contact deleted successfully.',
    contact,
  });
});

module.exports = {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};

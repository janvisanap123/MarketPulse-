const asyncHandler = require('../utils/asyncHandler');
const leadService = require('../services/leadService');

const listLeads = asyncHandler(async (req, res) => {
  const result = await leadService.listLeads(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const getLeadById = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(req.params.id, req.user);
  res.status(200).json({
    status: 'success',
    data: { lead },
  });
});

const createLead = asyncHandler(async (req, res) => {
  const lead = await leadService.createLead(req.body, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Lead created successfully.',
    data: { lead },
  });
});

const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLead(req.params.id, req.body, req.user);
  res.status(200).json({
    status: 'success',
    message: 'Lead updated successfully.',
    data: { lead },
  });
});

const addLeadNote = asyncHandler(async (req, res) => {
  const lead = await leadService.addLeadNote(req.params.id, req.body.text, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Note added to lead.',
    data: { lead },
  });
});

const deleteLead = asyncHandler(async (req, res) => {
  await leadService.deleteLead(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Lead deleted successfully.',
  });
});

module.exports = {
  listLeads,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  deleteLead,
};

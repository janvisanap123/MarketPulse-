const asyncHandler = require('../utils/asyncHandler');
const leadService = require('../services/leadService');

const getLeads = asyncHandler(async (req, res) => {
  const result = await leadService.listLeads(req.query, req.user);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const getLeadById = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    lead,
  });
});

const createLead = asyncHandler(async (req, res) => {
  const lead = await leadService.createLead(req.body, req.user);
  return res.status(201).json({
    success: true,
    message: 'Lead created successfully.',
    lead,
  });
});

const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLead(req.params.id, req.body, req.user);
  return res.status(200).json({
    success: true,
    message: 'Lead updated successfully.',
    lead,
  });
});

const addLeadNote = asyncHandler(async (req, res) => {
  const lead = await leadService.addLeadNote(req.params.id, req.body, req.user);
  return res.status(201).json({
    success: true,
    message: 'Note added successfully.',
    lead,
  });
});

const updateLeadNote = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLeadNote(
    req.params.id,
    req.params.noteId,
    req.body,
    req.user
  );
  return res.status(200).json({
    success: true,
    message: 'Note updated successfully.',
    lead,
  });
});

const deleteLeadNote = asyncHandler(async (req, res) => {
  const lead = await leadService.deleteLeadNote(
    req.params.id,
    req.params.noteId,
    req.user
  );
  return res.status(200).json({
    success: true,
    message: 'Note deleted successfully.',
    lead,
  });
});

const deleteLead = asyncHandler(async (req, res) => {
  const lead = await leadService.deleteLead(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Lead deleted successfully.',
    lead,
  });
});

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  updateLeadNote,
  deleteLeadNote,
  deleteLead,
};

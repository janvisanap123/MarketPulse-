const asyncHandler = require('../utils/asyncHandler');
const companyService = require('../services/companyService');

const getCompanies = asyncHandler(async (req, res) => {
  const result = await companyService.listCompanies(req.query, req.user);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const getCompanyById = asyncHandler(async (req, res) => {
  const result = await companyService.getCompanyById(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    ...result,
  });
});

const createCompany = asyncHandler(async (req, res) => {
  const company = await companyService.createCompany(req.body, req.user);
  return res.status(201).json({
    success: true,
    message: 'Company created successfully.',
    company,
  });
});

const updateCompany = asyncHandler(async (req, res) => {
  const company = await companyService.updateCompany(req.params.id, req.body, req.user);
  return res.status(200).json({
    success: true,
    message: 'Company updated successfully.',
    company,
  });
});

const deleteCompany = asyncHandler(async (req, res) => {
  const archive = req.query.archive === 'true';
  const result = await companyService.deleteCompany(req.params.id, { archive });
  return res.status(200).json({
    success: true,
    message: result.archived
      ? 'Company archived successfully.'
      : 'Company deleted successfully.',
    ...result,
  });
});

module.exports = {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};

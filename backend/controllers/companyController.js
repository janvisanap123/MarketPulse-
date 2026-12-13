const asyncHandler = require('../utils/asyncHandler');
const companyService = require('../services/companyService');

const listCompanies = asyncHandler(async (req, res) => {
  const result = await companyService.listCompanies(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const getCompanyById = asyncHandler(async (req, res) => {
  const result = await companyService.getCompanyById(req.params.id, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const createCompany = asyncHandler(async (req, res) => {
  const company = await companyService.createCompany(req.body, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Company created successfully.',
    data: { company },
  });
});

const updateCompany = asyncHandler(async (req, res) => {
  const company = await companyService.updateCompany(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Company updated successfully.',
    data: { company },
  });
});

const deleteCompany = asyncHandler(async (req, res) => {
  const hardDelete = req.query.permanent === 'true';
  const result = await companyService.deleteOrArchiveCompany(req.params.id, hardDelete);
  res.status(200).json({
    status: 'success',
    message: result.deleted ? 'Company permanently deleted.' : 'Company archived successfully.',
    data: result,
  });
});

module.exports = {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};

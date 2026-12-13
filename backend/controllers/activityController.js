const fs = require('fs');
const path = require('path');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const activityService = require('../services/activityService');
const companyService = require('../services/companyService');
const { uploadDir } = require('../middleware/uploadMiddleware');

const DEFAULT_BROCHURE_CONTENT = [
  'AURUM ERP FOR JEWELLERY ENTERPRISES — PRODUCT OVERVIEW',
  '=====================================================',
  '',
  'Built for Jewellery Manufacturers, Karigar Workshops, Bullion Wholesalers & Retail Showrooms.',
  '',
  '1. Precision Karat & Purity Ledger',
  '   - Real-time 24K / 22K / 18K / 14K gold weight reconciliation',
  '   - Hallmarking & HUID compliance tracking across branches',
  '',
  '2. Karigar Job-Work & Loss Control',
  '   - Issue raw bullion, stones & findings per artisan order',
  '   - Track melting loss, polishing dust recovery & turnaround time',
  '',
  '3. Multi-Showroom POS & Tagging',
  '   - Barcode / RFID tray scanning with live bullion rate lock',
  '   - Old gold exchange valuation & GST e-invoicing',
  '',
  '4. Enterprise Intelligence powered by MarketPulse',
  '   - Request a tailored deployment quote at /demo/contact',
].join('\n');

const listDemoCompanies = asyncHandler(async (_req, res) => {
  const companies = await companyService.listPublicDemoCompanies();
  res.status(200).json({
    status: 'success',
    data: { companies },
  });
});

const trackActivity = asyncHandler(async (req, res) => {
  const result = await activityService.trackActivity(req.body);
  res.status(result.recorded ? 201 : 200).json({
    status: 'success',
    message: result.duplicate
      ? 'Duplicate event within session ignored.'
      : 'Visitor activity recorded and intent score updated.',
    data: result,
  });
});

const getCompanyActivities = asyncHandler(async (req, res) => {
  const result = await activityService.getCompanyActivities(req.params.companyId, req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const listRecentActivities = asyncHandler(async (req, res) => {
  const result = await activityService.listRecentActivities(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const uploadBrochure = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach a brochure file to upload.', 400);
  }

  const targetPath = path.join(uploadDir, 'aurum-erp-brochure-latest' + path.extname(req.file.originalname));
  fs.copyFileSync(req.file.path, targetPath);

  res.status(201).json({
    status: 'success',
    message: 'ERP brochure uploaded successfully.',
    data: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    },
  });
});

const downloadBrochure = asyncHandler(async (_req, res) => {
  const pdfPath = path.join(uploadDir, 'aurum-erp-brochure-latest.pdf');
  if (fs.existsSync(pdfPath)) {
    return res.download(pdfPath, 'AurumERP-Jewellery-Suite-Brochure.pdf');
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="AurumERP-Jewellery-Suite-Brochure.txt"');
  return res.status(200).send(DEFAULT_BROCHURE_CONTENT);
});

module.exports = {
  listDemoCompanies,
  trackActivity,
  getCompanyActivities,
  listRecentActivities,
  uploadBrochure,
  downloadBrochure,
};

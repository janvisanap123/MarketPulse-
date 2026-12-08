const express = require('express');
const campaignController = require('../controllers/campaignController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get(
  '/match-companies',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  campaignController.matchCompanies
);

router.get('/', campaignController.getCampaigns);

router.post(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  campaignController.createCampaign
);

router.get('/:id', validateObjectId('id'), campaignController.getCampaignById);

router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  validateObjectId('id'),
  campaignController.updateCampaign
);

router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  validateObjectId('id'),
  campaignController.deleteCampaign
);

router.post(
  '/:id/companies',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  validateObjectId('id'),
  campaignController.associateCompanies
);

router.patch(
  '/:id/companies/:companyId',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  validateObjectId('id'),
  validateObjectId('companyId'),
  campaignController.updateCampaignAccountEngagement
);

router.delete(
  '/:id/companies/:companyId',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  validateObjectId('id'),
  validateObjectId('companyId'),
  campaignController.removeCompanyFromCampaign
);

module.exports = router;

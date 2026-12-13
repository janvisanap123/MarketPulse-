const express = require('express');
const campaignController = require('../controllers/campaignController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/audience/preview', authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER, ROLES.SALES_MANAGER), campaignController.previewAudience);
router.get('/', campaignController.listCampaigns);
router.get('/:id', validateObjectId('id'), campaignController.getCampaignById);
router.post('/', authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER), campaignController.createCampaign);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER), validateObjectId('id'), campaignController.updateCampaign);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER), validateObjectId('id'), campaignController.deleteCampaign);
router.post('/:id/accounts', authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER), validateObjectId('id'), campaignController.addTargetAccounts);
router.patch(
  '/:id/accounts/:accountId',
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  validateObjectId('id', 'accountId'),
  campaignController.updateAccountEngagement
);
router.delete(
  '/:id/accounts/:accountId',
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  validateObjectId('id', 'accountId'),
  campaignController.removeTargetAccount
);

module.exports = router;

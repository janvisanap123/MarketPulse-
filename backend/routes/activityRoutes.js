const express = require('express');
const activityController = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { trackingLimiter } = require('../middleware/rateLimitMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/demo-companies', activityController.listDemoCompanies);
router.get('/brochure', activityController.downloadBrochure);
router.post(
  '/brochure',
  protect,
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  upload.single('brochure'),
  activityController.uploadBrochure
);
router.post('/track', trackingLimiter, activityController.trackActivity);

router.get('/', protect, activityController.listRecentActivities);
router.get('/company/:companyId', protect, validateObjectId('companyId'), activityController.getCompanyActivities);

module.exports = router;

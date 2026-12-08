const express = require('express');
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Public demonstration website endpoints (visitor company selection & event tracking)
router.get('/demo-companies', activityController.getDemoCompanies);
router.post('/', activityController.recordActivity);

// Protected activity feed for MarketPulse workspace
router.get('/', authenticate, activityController.getActivities);

module.exports = router;

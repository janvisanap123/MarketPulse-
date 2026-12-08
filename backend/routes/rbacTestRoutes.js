const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorizeRoles(USER_ROLES.ADMIN), (req, res) => {
  res.status(200).json({
    success: true,
    scope: 'admin',
    message: 'Admin access verified.',
    user: req.user,
  });
});

router.get(
  '/sales-management',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  (req, res) => {
    res.status(200).json({
      success: true,
      scope: 'sales_management',
      message: 'Sales management access verified.',
      user: req.user,
    });
  }
);

router.get(
  '/sales-workspace',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  (req, res) => {
    res.status(200).json({
      success: true,
      scope: 'sales_workspace',
      message: 'Sales workspace access verified.',
      user: req.user,
    });
  }
);

router.get(
  '/marketing',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER),
  (req, res) => {
    res.status(200).json({
      success: true,
      scope: 'marketing',
      message: 'Marketing workspace access verified.',
      user: req.user,
    });
  }
);

module.exports = router;

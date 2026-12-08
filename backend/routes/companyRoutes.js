const express = require('express');
const companyController = require('../controllers/companyController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get('/', companyController.getCompanies);

router.post(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  companyController.createCompany
);

router.get('/:id', validateObjectId('id'), companyController.getCompanyById);

router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  validateObjectId('id'),
  companyController.updateCompany
);

router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  validateObjectId('id'),
  companyController.deleteCompany
);

module.exports = router;

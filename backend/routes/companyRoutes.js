const express = require('express');
const companyController = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/', companyController.listCompanies);
router.get('/:id', validateObjectId('id'), companyController.getCompanyById);
router.post('/', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), companyController.createCompany);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), validateObjectId('id'), companyController.updateCompany);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), validateObjectId('id'), companyController.deleteCompany);

module.exports = router;

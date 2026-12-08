const express = require('express');
const contactController = require('../controllers/contactController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get('/', contactController.getContacts);

router.post(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  contactController.createContact
);

router.get('/:id', validateObjectId('id'), contactController.getContactById);

router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  validateObjectId('id'),
  contactController.updateContact
);

router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  validateObjectId('id'),
  contactController.deleteContact
);

module.exports = router;

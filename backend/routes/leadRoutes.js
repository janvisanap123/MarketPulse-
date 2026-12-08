const express = require('express');
const leadController = require('../controllers/leadController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get('/', leadController.getLeads);

router.post(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  leadController.createLead
);

router.get('/:id', validateObjectId('id'), leadController.getLeadById);

router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  validateObjectId('id'),
  leadController.updateLead
);

router.post(
  '/:id/notes',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  validateObjectId('id'),
  leadController.addLeadNote
);

router.put(
  '/:id/notes/:noteId',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  validateObjectId('id'),
  validateObjectId('noteId'),
  leadController.updateLeadNote
);

router.delete(
  '/:id/notes/:noteId',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE),
  validateObjectId('id'),
  validateObjectId('noteId'),
  leadController.deleteLeadNote
);

router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  validateObjectId('id'),
  leadController.deleteLead
);

module.exports = router;

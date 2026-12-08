const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER),
  userController.getUsers
);

router.post('/', authorizeRoles(USER_ROLES.ADMIN), userController.createUser);

router.get(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN),
  validateObjectId('id'),
  userController.getUserById
);

router.put(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN),
  validateObjectId('id'),
  userController.updateUser
);

router.delete(
  '/:id',
  authorizeRoles(USER_ROLES.ADMIN),
  validateObjectId('id'),
  userController.deleteUser
);

module.exports = router;

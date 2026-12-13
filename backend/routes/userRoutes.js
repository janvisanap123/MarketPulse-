const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), userController.listUsers);
router.post('/', authorize(ROLES.ADMIN), userController.createUser);
router.patch('/:id', authorize(ROLES.ADMIN), validateObjectId('id'), userController.updateUser);

module.exports = router;

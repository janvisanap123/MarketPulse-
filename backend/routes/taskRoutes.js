const express = require('express');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP));

router.get('/', taskController.listTasks);
router.post('/', taskController.createTask);
router.patch('/:id', validateObjectId('id'), taskController.updateTask);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), validateObjectId('id'), taskController.deleteTask);

module.exports = router;

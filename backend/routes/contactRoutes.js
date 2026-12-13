const express = require('express');
const contactController = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/', contactController.listContacts);
router.get('/:id', validateObjectId('id'), contactController.getContactById);
router.post('/', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP), contactController.createContact);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP), validateObjectId('id'), contactController.updateContact);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), validateObjectId('id'), contactController.deleteContact);

module.exports = router;

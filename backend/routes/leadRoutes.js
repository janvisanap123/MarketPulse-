const express = require('express');
const leadController = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP));

router.get('/', leadController.listLeads);
router.get('/:id', validateObjectId('id'), leadController.getLeadById);
router.post('/', leadController.createLead);
router.patch('/:id', validateObjectId('id'), leadController.updateLead);
router.post('/:id/notes', validateObjectId('id'), leadController.addLeadNote);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), validateObjectId('id'), leadController.deleteLead);

module.exports = router;

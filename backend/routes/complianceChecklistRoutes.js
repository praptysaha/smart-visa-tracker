const express = require('express');
const router = express.Router();

const {
    createChecklist,
    getMyChecklists,
    updateChecklist,
    deleteChecklist
} = require('../controllers/complianceChecklistController');

const { protect } = require('../middleware/authMiddleware');

// All Compliance Checklist routes require authentication
router.use(protect);

router.route('/')
    .post(createChecklist)
    .get(getMyChecklists);

router.route('/:id')
    .put(updateChecklist)
    .delete(deleteChecklist);

module.exports = router;

const express = require('express');
const router = express.Router();

const {
    createInsurance,
    getMyInsurances,
    updateInsurance,
    deleteInsurance
} = require('../controllers/insuranceController');

const { protect } = require('../middleware/authMiddleware');

// All Insurance Routes Require Authentication
router.use(protect);

router.route('/')
    .post(createInsurance)
    .get(getMyInsurances);

router.route('/:id')
    .put(updateInsurance)
    .delete(deleteInsurance);

module.exports = router;

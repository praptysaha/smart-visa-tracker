
const express = require('express');

const router = express.Router();

const {
    addVisaRenewal,
    getVisaRenewals,
    updateVisaRenewal,
    deleteVisaRenewal
} = require('../controllers/visaRenewalController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .post(addVisaRenewal)
    .get(getVisaRenewals);

router.route('/:id')
    .put(updateVisaRenewal)
    .delete(deleteVisaRenewal);

module.exports = router;

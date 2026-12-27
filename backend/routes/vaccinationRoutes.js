
const express = require('express');
const router = express.Router();

const {
    createVaccination,
    getMyVaccinations,
    updateVaccination,
    deleteVaccination
} = require('../controllers/vaccinationController');

const { protect } = require('../middleware/authMiddleware');

// All Vaccination Routes Require Authentication
router.use(protect);

router.route('/')
    .post(createVaccination)
    .get(getMyVaccinations);

router.route('/:id')
    .put(updateVaccination)
    .delete(deleteVaccination);

module.exports = router;


const express = require('express');
const router = express.Router();

const {
    addPassport,
    getPassports,
    getPassportById,
    updatePassport,
    deletePassport
} = require('../controllers/passportController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', addPassport);
router.get('/', getPassports);
router.get('/:id', getPassportById);
router.put('/:id', updatePassport);
router.delete('/:id', deletePassport);

module.exports = router;

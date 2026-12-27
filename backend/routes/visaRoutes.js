
const express = require('express');
const router = express.Router();

const {
    addVisa,
    getVisas,
    getVisaById,
    updateVisa,
    deleteVisa
} = require('../controllers/visaController');

const { protect } = require('../middleware/authMiddleware');

// All visa routes require authentication
router.use(protect);

router.post('/', addVisa);
router.get('/', getVisas);
router.get('/:id', getVisaById);
router.put('/:id', updateVisa);
router.delete('/:id', deleteVisa);

module.exports = router;

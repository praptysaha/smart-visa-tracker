
const express = require('express');
const router = express.Router();

const {
    addTravelHistory,
    getTravelHistory,
    updateTravelHistory,
    deleteTravelHistory
} = require('../controllers/travelHistoryController');

const { protect } = require('../middleware/authMiddleware');

// All Travel History routes require authentication
router.use(protect);

router.route('/')
    .post(addTravelHistory)
    .get(getTravelHistory);

router.route('/:id')
    .put(updateTravelHistory)
    .delete(deleteTravelHistory);

module.exports = router;


const express = require('express');
const router = express.Router();

const {
    getDashboardAnalytics
} = require('../controllers/analyticsController');

const { protect } = require('../middleware/authMiddleware');

// Dashboard Analytics requires authentication
router.use(protect);

router.get('/', getDashboardAnalytics);

module.exports = router;

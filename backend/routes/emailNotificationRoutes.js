
const express = require('express');
const router = express.Router();

const {
    sendExpiryReminderEmails
} = require('../controllers/emailNotificationController');

const { protect } = require('../middleware/authMiddleware');

// All email notification routes require authentication
router.use(protect);

// Send due expiry reminder emails
router.post('/send', sendExpiryReminderEmails);

module.exports = router;

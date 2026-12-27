
const express = require('express');
const router = express.Router();

const {
    createReminder,
    getReminders,
    generateExpiryReminders,
    updateReminderStatus,
    deleteReminder
} = require('../controllers/reminderController');

const { protect } = require('../middleware/authMiddleware');

// All reminder routes require authentication
router.use(protect);

// Create reminder
router.post('/', createReminder);

// Get all reminders
router.get('/', getReminders);

//Generate Expiry Reminders
router.post('/generate', generateExpiryReminders);

// Update reminder status
router.put('/:id/status', updateReminderStatus);

// Delete reminder
router.delete('/:id', deleteReminder);

module.exports = router;


const cron = require('node-cron');

const {
    processDueReminderEmails
} = require('../controllers/emailNotificationController');

const startReminderScheduler = () => {
    cron.schedule(
        '0 9 * * *',
        async () => {
            console.log('Starting daily expiry reminder email job...');

            try {
                const result = await processDueReminderEmails();

                console.log('Daily reminder email job completed:', result);
            } catch (error) {
                console.error(
                    'Daily reminder email job failed:',
                    error.message
                );
            }
        },
        {
            timezone: 'Asia/Kolkata'
        }
    );

    console.log('Daily Reminder Scheduler started (9:00 AM IST).');
};

module.exports = startReminderScheduler;

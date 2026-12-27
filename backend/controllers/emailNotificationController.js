
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const Passport = require('../models/Passport');
const Visa = require('../models/Visa');
const Document = require('../models/Document');
const sendEmail = require('../utils/sendEmail');

const escapeHtml = (value = '') =>
    String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);

// Process due expiry reminder emails.
// userId is optional: when omitted, all users are processed.
const processDueReminderEmails = async (userId = null) => {
    const filter = {
        status: 'Pending',
        isAutomatic: true,
        reminderDate: { $lte: new Date() },
        emailSent: { $ne: true },
        emailSending: { $ne: true }
    };

    if (userId) {
        filter.user = userId;
    }

    const reminders = await Reminder.find(filter);

    let sentCount = 0;
    let failedCount = 0;

    const sourceModels = {
        Passport,
        Visa,
        Document
    };

    for (const reminder of reminders) {
        // Atomically claim this reminder to prevent duplicate sends.
        const claimedReminder = await Reminder.findOneAndUpdate(
            {
                _id: reminder._id,
                emailSent: { $ne: true },
                emailSending: { $ne: true }
            },
            {
                $set: { emailSending: true }
            },
            { new: true }
        );

        if (!claimedReminder) continue;

        try {
            const user = await User.findById(reminder.user);
            const SourceModel = sourceModels[reminder.sourceModel];

            if (!user || !user.email || !SourceModel) {
                await Reminder.updateOne(
                    { _id: reminder._id },
                    { $set: { emailSending: false } }
                );
                continue;
            }

            const source = await SourceModel.findOne({
                _id: reminder.relatedDocumentId,
                user: reminder.user
            });

            if (!source) {
                await Reminder.updateOne(
                    { _id: reminder._id },
                    { $set: { emailSending: false } }
                );
                continue;
            }

            await sendEmail({
                email: user.email,
                subject: reminder.title,
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px;">
                        <h2>Smart Visa Tracker</h2>
                        <h3>${escapeHtml(reminder.title)}</h3>
                        <p>Hello ${escapeHtml(user.fullName)},</p>
                        <p>${escapeHtml(reminder.description)}</p>
                        <p>
                            Please review your travel document
                            and take necessary action before expiry.
                        </p>
                        <p>
                            Reminder: ${reminder.daysBefore}
                            days before expiry.
                        </p>
                        <p>Thank you,<br/>Smart Visa Tracker Team</p>
                    </div>
                `
            });

            await Reminder.updateOne(
                { _id: reminder._id },
                {
                    $set: {
                        emailSent: true,
                        emailSentAt: new Date(),
                        emailSending: false
                    }
                }
            );

            sentCount++;
        } catch (error) {
            await Reminder.updateOne(
                { _id: reminder._id },
                { $set: { emailSending: false } }
            );

            failedCount++;
            console.error(
                `Failed to send reminder ${reminder._id}:`,
                error.message
            );
        }
    }

    return { sentCount, failedCount };
};

// API: send due emails for the logged-in user
exports.sendExpiryReminderEmails = async (req, res) => {
    try {
        const result = await processDueReminderEmails(req.user.id);

        res.status(200).json({
            success: true,
            message: 'Expiry reminder emails processed successfully.',
            ...result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to process expiry reminder emails.',
            error: error.message
        });
    }
};

// Export for the daily scheduler
exports.processDueReminderEmails = processDueReminderEmails;

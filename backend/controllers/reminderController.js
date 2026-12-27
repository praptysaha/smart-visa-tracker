
const Reminder = require('../models/Reminder');
const Passport = require('../models/Passport');
const Visa = require('../models/Visa');
const Document = require('../models/Document');

// Generate automatic expiry reminders
const generateExpiryReminders = async (userId) => {
    const reminderDays = [90, 60, 30];

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const sources = [
        {
            model: Passport,
            sourceModel: 'Passport',
            reminderType: 'Passport Expiry',
            getTitle: () => 'Passport Expiry Reminder'
        },
        {
            model: Visa,
            sourceModel: 'Visa',
            reminderType: 'Visa Expiry',
            getTitle: (item) => `${item.country} ${item.visaType} Expiry Reminder`
        },
        {
            model: Document,
            sourceModel: 'Document',
            reminderType: 'Document Expiry',
            getTitle: (item) => `${item.documentName} Expiry Reminder`
        }
    ];

    let generatedCount = 0;

    for (const source of sources) {
        const items = await source.model.find({
            user: userId,
            expiryDate: { $ne: null, $exists: true }
        });

        for (const item of items) {
            if (!item.expiryDate) continue;

            const expiryDate = new Date(item.expiryDate);
            expiryDate.setUTCHours(0, 0, 0, 0);

            if (expiryDate < today) continue;

            for (const days of reminderDays) {
                const reminderDate = new Date(expiryDate);

                reminderDate.setUTCDate(
                    reminderDate.getUTCDate() - days
                );

                if (reminderDate < today) continue;

                const filter = {
                    user: userId,
                    sourceModel: source.sourceModel,
                    relatedDocumentId: item._id,
                    daysBefore: days,
                    isAutomatic: true
                };

                const result = await Reminder.updateOne(
                    filter,
                    {
                        $setOnInsert: {
                            user: userId,
                            title: `${source.getTitle(item)} - ${days} Days`,
                            description: `Your ${source.sourceModel.toLowerCase()} expires on ${expiryDate.toISOString().split('T')[0]}.`,
                            reminderType: source.reminderType,
                            relatedDocumentId: item._id,
                            sourceModel: source.sourceModel,
                            reminderDate,
                            daysBefore: days,
                            status: 'Pending',
                            isAutomatic: true
                        }
                    },
                    { upsert: true }
                );

                if (result.upsertedCount > 0) {
                    generatedCount++;
                }
            }
        }
    }

    return generatedCount;
};

// Generate expiry reminders API
exports.generateExpiryReminders = async (req, res) => {
    try {
        const generatedCount = await generateExpiryReminders(req.user.id);

        res.status(200).json({
            success: true,
            message: 'Expiry reminders generated successfully!',
            generatedCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate expiry reminders.',
            error: error.message
        });
    }
};

// Create a custom reminder
exports.createReminder = async (req, res) => {
    try {
        const {
            title,
            description,
            reminderType,
            reminderDate
        } = req.body;

        if (!title || !reminderType || !reminderDate) {
            return res.status(400).json({
                success: false,
                message: 'Title, reminder type and reminder date are required.'
            });
        }

        const validTypes = [
            'Passport Expiry',
            'Visa Expiry',
            'Document Expiry',
            'Custom'
        ];

        if (!validTypes.includes(reminderType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reminder type.'
            });
        }

        const parsedDate = new Date(reminderDate);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reminder date.'
            });
        }

        const reminder = await Reminder.create({
            user: req.user.id,
            title,
            description,
            reminderType,
            reminderDate: parsedDate,
            isAutomatic: false
        });

        res.status(201).json({
            success: true,
            message: 'Reminder created successfully!',
            reminder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create reminder.',
            error: error.message
        });
    }
};

// Get all reminders for logged-in user
// Get all reminders and automatically generate expiry reminders
exports.getReminders = async (req, res) => {
    try {
        await generateExpiryReminders(req.user.id);

        const reminders = await Reminder.find({
            user: req.user.id
        }).sort({ reminderDate: 1 });

        res.status(200).json({
            success: true,
            count: reminders.length,
            reminders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reminders.',
            error: error.message
        });
    }
};

// Update reminder status
exports.updateReminderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['Pending', 'Completed'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reminder status.'
            });
        }

        const reminder = await Reminder.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            { status },
            { new: true, runValidators: true }
        );

        if (!reminder) {
            return res.status(404).json({
                success: false,
                message: 'Reminder not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Reminder status updated successfully!',
            reminder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update reminder status.',
            error: error.message
        });
    }
};

// Delete reminder
exports.deleteReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!reminder) {
            return res.status(404).json({
                success: false,
                message: 'Reminder not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Reminder deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete reminder.',
            error: error.message
        });
    }
};


require('dotenv').config();

const mongoose = require('mongoose');
const Visa = require('../models/Visa');
const Reminder = require('../models/Reminder');

const createTestEmailReminder = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const visa = await Visa.findOne({
            visaNumber: 'TEST-JP-2026'
        }).sort({ createdAt: -1 });

        if (!visa) {
            throw new Error('Test Visa not found.');
        }

        const existingReminder = await Reminder.findOne({
            user: visa.user,
            sourceModel: 'Visa',
            relatedDocumentId: visa._id,
            daysBefore: 0
        });

        if (existingReminder) {
            console.log('Test email reminder already exists.');
            return;
        }

        await Reminder.create({
            user: visa.user,
            title: 'Test Email Notification',
            description: 'This is a test email notification.',
            reminderType: 'Visa Expiry',
            relatedDocumentId: visa._id,
            sourceModel: 'Visa',
            reminderDate: new Date(Date.now() - 60000),
            daysBefore: 0,
            status: 'Pending',
            isAutomatic: true
        });

        console.log('Test Email Reminder Created Successfully!');
    } catch (error) {
        console.error('Test Reminder Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createTestEmailReminder();

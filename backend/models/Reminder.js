
const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ''
        },

        reminderType: {
            type: String,
            required: true,
            enum: [
                'Passport Expiry',
                'Visa Expiry',
                'Document Expiry',
                'Custom'
            ]
        },

        relatedDocumentId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        sourceModel: {
            type: String,
            enum: ['Passport', 'Visa', 'Document', null],
            default: null
        },

        reminderDate: {
            type: Date,
            required: true
        },

        daysBefore: {
            type: Number,
            default: 0,
            min: 0
        },

        status: {
            type: String,
            enum: ['Pending', 'Completed'],
            default: 'Pending'
        },

        isAutomatic: {
            type: Boolean,
            default: false
        },

        emailSent: {
            type: Boolean,
            default: false
        },

        emailSentAt: {
            type: Date,
            default: null
        },

        emailSending: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

reminderSchema.index({ user: 1, reminderDate: 1 });
reminderSchema.index({ user: 1, status: 1 });

reminderSchema.index(
    {
        user: 1,
        sourceModel: 1,
        relatedDocumentId: 1,
        daysBefore: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            isAutomatic: true
        }
    }
);

module.exports = mongoose.model('Reminder', reminderSchema);

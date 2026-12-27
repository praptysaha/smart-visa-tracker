
const mongoose = require('mongoose');

const visaRenewalSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        visa: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Visa',
            required: true
        },

        country: {
            type: String,
            required: true,
            trim: true
        },

        visaType: {
            type: String,
            required: true,
            trim: true
        },

        previousExpiryDate: {
            type: Date,
            required: true
        },

        renewalApplicationDate: {
            type: Date,
            required: true
        },

        newIssueDate: {
            type: Date,
            required: true
        },

        newExpiryDate: {
            type: Date,
            required: true
        },

        renewalStatus: {
            type: String,
            enum: ['Applied', 'Approved', 'Rejected', 'Pending'],
            default: 'Pending'
        },

        notes: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

visaRenewalSchema.index({ user: 1, visa: 1, renewalApplicationDate: -1 });

module.exports = mongoose.model('VisaRenewal', visaRenewalSchema);

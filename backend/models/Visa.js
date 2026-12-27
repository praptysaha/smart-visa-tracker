const mongoose = require('mongoose');

const visaSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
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

        visaNumber: {
            type: String,
            trim: true,
            default: ''
        },

        issueDate: {
            type: Date,
            required: true
        },

        expiryDate: {
            type: Date,
            required: true
        },

        entriesAllowed: {
            type: String,
            enum: ['Single Entry', 'Multiple Entry'],
            default: 'Single Entry'
        },

        purpose: {
            type: String,
            trim: true,
            default: ''
        },

        status: {
            type: String,
            enum: ['Active', 'Expired', 'Cancelled'],
            default: 'Active'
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

visaSchema.index({ user: 1, expiryDate: 1 });

module.exports = mongoose.model('Visa', visaSchema);
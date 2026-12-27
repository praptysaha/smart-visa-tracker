
const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        providerName: {
            type: String,
            required: true,
            trim: true
        },
        policyNumber: {
            type: String,
            required: true,
            trim: true
        },
        coverageType: {
            type: String,
            required: true,
            trim: true
        },
        coverageAmount: {
            type: Number,
            min: 0,
            default: 0
        },
        startDate: {
            type: Date,
            required: true
        },
        expiryDate: {
            type: Date,
            required: true
        },
        destinationCountry: {
            type: String,
            trim: true,
            default: ''
        },
        emergencyContact: {
            type: String,
            trim: true,
            default: ''
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

insuranceSchema.index({
    user: 1,
    expiryDate: 1
});

module.exports = mongoose.model(
    'Insurance',
    insuranceSchema
);

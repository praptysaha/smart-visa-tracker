
const mongoose = require('mongoose');

const travelHistorySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        visa: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Visa',
            default: null
        },
        destinationCountry: {
            type: String,
            required: true,
            trim: true
        },
        travelPurpose: {
            type: String,
            required: true,
            trim: true
        },
        departureDate: {
            type: Date,
            required: true
        },
        returnDate: {
            type: Date,
            required: true
        },
        entryType: {
            type: String,
            enum: ['Single Entry', 'Multiple Entry', 'Visa-Free', 'Other'],
            default: 'Other'
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },
        status: {
            type: String,
            enum: ['Planned', 'Completed', 'Cancelled'],
            default: 'Planned'
        }
    },
    {
        timestamps: true
    }
);

travelHistorySchema.index({ user: 1, departureDate: -1 });
travelHistorySchema.index({ visa: 1 });

module.exports = mongoose.model('TravelHistory', travelHistorySchema);

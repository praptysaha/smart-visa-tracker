
const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        documentName: {
            type: String,
            required: true,
            trim: true
        },

        documentType: {
            type: String,
            required: true,
            enum: [
                'Passport Copy',
                'Visa Copy',
                'Travel Insurance',
                'Vaccination Certificate',
                'Flight Ticket',
                'Hotel Booking',
                'Identity Proof',
                'Other'
            ]
        },

        description: {
            type: String,
            trim: true,
            default: ''
        },

        fileName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        expiryDate: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

documentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Document', documentSchema);

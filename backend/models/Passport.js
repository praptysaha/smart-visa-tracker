
const mongoose = require('mongoose');

const passportSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        passportNumber: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },

        country: {
            type: String,
            required: true,
            trim: true
        },

        nationality: {
            type: String,
            required: true,
            trim: true
        },

        dateOfBirth: {
            type: Date,
            required: true
        },

        issueDate: {
            type: Date,
            required: true
        },

        expiryDate: {
            type: Date,
            required: true
        },

        placeOfIssue: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

passportSchema.index(
    { user: 1, passportNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model('Passport', passportSchema);

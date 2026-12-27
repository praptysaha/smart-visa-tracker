
const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        vaccineName: {
            type: String,
            required: true,
            trim: true
        },
        doseNumber: {
            type: Number,
            min: 1,
            default: 1
        },
        vaccinationDate: {
            type: Date,
            required: true
        },
        nextDueDate: {
            type: Date,
            default: null
        },
        administeredBy: {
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

vaccinationSchema.index({
    user: 1,
    vaccinationDate: -1
});

module.exports = mongoose.model(
    'Vaccination',
    vaccinationSchema
);

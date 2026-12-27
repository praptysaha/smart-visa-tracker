const mongoose = require('mongoose');

const complianceChecklistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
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
        checklistItems: [
            {
                title: {
                    type: String,
                    required: true,
                    trim: true
                },
                category: {
                    type: String,
                    enum: [
                        'Visa',
                        'Passport',
                        'Insurance',
                        'Vaccination',
                        'Travel Documents',
                        'Other'
                    ],
                    default: 'Other'
                },
                description: {
                    type: String,
                    trim: true,
                    default: ''
                },
                isCompleted: {
                    type: Boolean,
                    default: false
                }
            }
        ],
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

complianceChecklistSchema.index({ user: 1, destinationCountry: 1 });

module.exports = mongoose.model(
    'ComplianceChecklist',
    complianceChecklistSchema
);
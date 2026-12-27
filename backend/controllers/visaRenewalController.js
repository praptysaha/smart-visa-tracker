
const Visa = require('../models/Visa');
const VisaRenewal = require('../models/VisaRenewal');

// Add visa renewal record
exports.addVisaRenewal = async (req, res) => {
    try {
        const {
            visaId,
            renewalApplicationDate,
            newIssueDate,
            newExpiryDate,
            renewalStatus,
            notes
        } = req.body;

        if (!visaId || !renewalApplicationDate || !newIssueDate || !newExpiryDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required renewal details.'
            });
        }

        const visa = await Visa.findOne({
            _id: visaId,
            user: req.user.id
        });

        if (!visa) {
            return res.status(404).json({
                success: false,
                message: 'Visa not found.'
            });
        }

        const applicationDate = new Date(renewalApplicationDate);
        const issueDate = new Date(newIssueDate);
        const expiryDate = new Date(newExpiryDate);

        if (
            Number.isNaN(applicationDate.getTime()) ||
            Number.isNaN(issueDate.getTime()) ||
            Number.isNaN(expiryDate.getTime()) ||
            expiryDate <= issueDate
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid renewal dates. New expiry must be later than new issue date.'
            });
        }

        const renewal = await VisaRenewal.create({
            user: req.user.id,
            visa: visa._id,
            country: visa.country,
            visaType: visa.visaType,
            previousExpiryDate: visa.expiryDate,
            renewalApplicationDate: applicationDate,
            newIssueDate: issueDate,
            newExpiryDate: expiryDate,
            renewalStatus: renewalStatus || 'Pending',
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Visa renewal record added successfully!',
            renewal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add visa renewal record.',
            error: error.message
        });
    }
};

// Get all renewal records of logged-in user
exports.getVisaRenewals = async (req, res) => {
    try {
        const renewals = await VisaRenewal.find({
            user: req.user.id
        })
            .populate('visa', 'country visaType visaNumber')
            .sort({ renewalApplicationDate: -1 });

        res.status(200).json({
            success: true,
            count: renewals.length,
            renewals
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visa renewal records.',
            error: error.message
        });
    }
};

// Update a renewal record
exports.updateVisaRenewal = async (req, res) => {
    try {
        const renewal = await VisaRenewal.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!renewal) {
            return res.status(404).json({
                success: false,
                message: 'Visa renewal record not found.'
            });
        }

        const allowedFields = [
            'renewalApplicationDate',
            'newIssueDate',
            'newExpiryDate',
            'renewalStatus',
            'notes'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                renewal[field] = req.body[field];
            }
        });

        if (
            !renewal.renewalApplicationDate ||
            !renewal.newIssueDate ||
            !renewal.newExpiryDate ||
            new Date(renewal.newExpiryDate) <= new Date(renewal.newIssueDate)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid renewal dates.'
            });
        }

        await renewal.save();

        res.status(200).json({
            success: true,
            message: 'Visa renewal record updated successfully!',
            renewal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update visa renewal record.',
            error: error.message
        });
    }
};

// Delete a renewal record
exports.deleteVisaRenewal = async (req, res) => {
    try {
        const renewal = await VisaRenewal.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!renewal) {
            return res.status(404).json({
                success: false,
                message: 'Visa renewal record not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Visa renewal record deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete visa renewal record.',
            error: error.message
        });
    }
};

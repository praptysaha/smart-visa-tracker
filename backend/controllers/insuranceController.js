
const Insurance = require('../models/Insurance');

// Create Insurance Record
const createInsurance = async (req, res) => {
    try {
        const {
            providerName,
            policyNumber,
            coverageType,
            coverageAmount,
            startDate,
            expiryDate,
            destinationCountry,
            emergencyContact,
            notes
        } = req.body;

        if (
            !providerName ||
            !policyNumber ||
            !coverageType ||
            !startDate ||
            !expiryDate
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required insurance details.'
            });
        }

        if (new Date(expiryDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: 'Expiry date cannot be before start date.'
            });
        }

        const insurance = await Insurance.create({
            user: req.user._id,
            providerName,
            policyNumber,
            coverageType,
            coverageAmount,
            startDate,
            expiryDate,
            destinationCountry,
            emergencyContact,
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Insurance record created successfully!',
            insurance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create insurance record.',
            error: error.message
        });
    }
};

// Get My Insurance Records
const getMyInsurances = async (req, res) => {
    try {
        const insurances = await Insurance.find({
            user: req.user._id
        }).sort({ expiryDate: 1 });

        res.status(200).json({
            success: true,
            count: insurances.length,
            insurances
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch insurance records.',
            error: error.message
        });
    }
};

// Update Insurance Record
const updateInsurance = async (req, res) => {
    try {
        const insurance = await Insurance.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!insurance) {
            return res.status(404).json({
                success: false,
                message: 'Insurance record not found.'
            });
        }

        const allowedFields = [
            'providerName',
            'policyNumber',
            'coverageType',
            'coverageAmount',
            'startDate',
            'expiryDate',
            'destinationCountry',
            'emergencyContact',
            'notes'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                insurance[field] = req.body[field];
            }
        });

        if (new Date(insurance.expiryDate) < new Date(insurance.startDate)) {
            return res.status(400).json({
                success: false,
                message: 'Expiry date cannot be before start date.'
            });
        }

        await insurance.save();

        res.status(200).json({
            success: true,
            message: 'Insurance record updated successfully!',
            insurance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update insurance record.',
            error: error.message
        });
    }
};

// Delete Insurance Record
const deleteInsurance = async (req, res) => {
    try {
        const insurance = await Insurance.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!insurance) {
            return res.status(404).json({
                success: false,
                message: 'Insurance record not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Insurance record deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete insurance record.',
            error: error.message
        });
    }
};

module.exports = {
    createInsurance,
    getMyInsurances,
    updateInsurance,
    deleteInsurance
};

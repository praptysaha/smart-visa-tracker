
const Visa = require('../models/Visa');

// Add a new visa
exports.addVisa = async (req, res) => {
    try {
        const {
            country,
            visaType,
            visaNumber,
            issueDate,
            expiryDate,
            entriesAllowed,
            purpose,
            notes
        } = req.body;

        if (!country || !visaType || !issueDate || !expiryDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required visa details.'
            });
        }

        const issue = new Date(issueDate);
        const expiry = new Date(expiryDate);

        if (
            Number.isNaN(issue.getTime()) ||
            Number.isNaN(expiry.getTime()) ||
            expiry <= issue
        ) {
            return res.status(400).json({
                success: false,
                message: 'Expiry date must be later than issue date.'
            });
        }

        const visa = await Visa.create({
            user: req.user.id,
            country,
            visaType,
            visaNumber,
            issueDate: issue,
            expiryDate: expiry,
            entriesAllowed,
            purpose,
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Visa added successfully!',
            visa
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add visa.',
            error: error.message
        });
    }
};

// Get all visas of logged-in user
exports.getVisas = async (req, res) => {
    try {
        const visas = await Visa.find({
            user: req.user.id
        }).sort({ expiryDate: 1 });

        const updatedVisas = visas.map((visa) => {
            const visaData = visa.toObject();

            if (
                visaData.status !== 'Cancelled' &&
                new Date(visaData.expiryDate) < new Date()
            ) {
                visaData.status = 'Expired';
            } else if (visaData.status !== 'Cancelled') {
                visaData.status = 'Active';
            }

            return visaData;
        });

        res.status(200).json({
            success: true,
            count: updatedVisas.length,
            visas: updatedVisas
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visas.',
            error: error.message
        });
    }
};

// Get a single visa
exports.getVisaById = async (req, res) => {
    try {
        const visa = await Visa.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!visa) {
            return res.status(404).json({
                success: false,
                message: 'Visa not found.'
            });
        }

        res.status(200).json({
            success: true,
            visa
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch visa.',
            error: error.message
        });
    }
};

// Update visa
exports.updateVisa = async (req, res) => {
    try {
        const visa = await Visa.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!visa) {
            return res.status(404).json({
                success: false,
                message: 'Visa not found.'
            });
        }

        const allowedFields = [
            'country',
            'visaType',
            'visaNumber',
            'issueDate',
            'expiryDate',
            'entriesAllowed',
            'purpose',
            'status',
            'notes'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                visa[field] = req.body[field];
            }
        });

        if (
            !visa.issueDate ||
            !visa.expiryDate ||
            new Date(visa.expiryDate) <= new Date(visa.issueDate)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Expiry date must be later than issue date.'
            });
        }

        await visa.save();

        res.status(200).json({
            success: true,
            message: 'Visa updated successfully!',
            visa
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update visa.',
            error: error.message
        });
    }
};

// Delete visa
exports.deleteVisa = async (req, res) => {
    try {
        const visa = await Visa.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!visa) {
            return res.status(404).json({
                success: false,
                message: 'Visa not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Visa deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete visa.',
            error: error.message
        });
    }
};

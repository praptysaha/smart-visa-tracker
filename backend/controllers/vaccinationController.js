
const Vaccination = require('../models/Vaccination');

// Create Vaccination Record
const createVaccination = async (req, res) => {
    try {
        const {
            vaccineName,
            doseNumber,
            vaccinationDate,
            nextDueDate,
            administeredBy,
            notes
        } = req.body;

        if (!vaccineName || !vaccinationDate) {
            return res.status(400).json({
                success: false,
                message: 'Vaccine name and vaccination date are required.'
            });
        }

        if (
            nextDueDate &&
            new Date(nextDueDate) < new Date(vaccinationDate)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Next due date cannot be before vaccination date.'
            });
        }

        const vaccination = await Vaccination.create({
            user: req.user._id,
            vaccineName,
            doseNumber,
            vaccinationDate,
            nextDueDate: nextDueDate || null,
            administeredBy,
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Vaccination record created successfully!',
            vaccination
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create vaccination record.',
            error: error.message
        });
    }
};

// Get My Vaccination Records
const getMyVaccinations = async (req, res) => {
    try {
        const vaccinations = await Vaccination.find({
            user: req.user._id
        }).sort({ vaccinationDate: -1 });

        res.status(200).json({
            success: true,
            count: vaccinations.length,
            vaccinations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch vaccination records.',
            error: error.message
        });
    }
};

// Update Vaccination Record
const updateVaccination = async (req, res) => {
    try {
        const vaccination = await Vaccination.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!vaccination) {
            return res.status(404).json({
                success: false,
                message: 'Vaccination record not found.'
            });
        }

        const allowedFields = [
            'vaccineName',
            'doseNumber',
            'vaccinationDate',
            'nextDueDate',
            'administeredBy',
            'notes'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                vaccination[field] = req.body[field];
            }
        });

        if (
            vaccination.nextDueDate &&
            new Date(vaccination.nextDueDate) <
            new Date(vaccination.vaccinationDate)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Next due date cannot be before vaccination date.'
            });
        }

        await vaccination.save();

        res.status(200).json({
            success: true,
            message: 'Vaccination record updated successfully!',
            vaccination
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update vaccination record.',
            error: error.message
        });
    }
};

// Delete Vaccination Record
const deleteVaccination = async (req, res) => {
    try {
        const vaccination = await Vaccination.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!vaccination) {
            return res.status(404).json({
                success: false,
                message: 'Vaccination record not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Vaccination record deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete vaccination record.',
            error: error.message
        });
    }
};

module.exports = {
    createVaccination,
    getMyVaccinations,
    updateVaccination,
    deleteVaccination
};

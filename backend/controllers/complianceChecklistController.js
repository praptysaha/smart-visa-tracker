const ComplianceChecklist = require('../models/ComplianceChecklist');

// Create Compliance Checklist
const createChecklist = async (req, res) => {
    try {
        const {
            destinationCountry,
            travelPurpose,
            checklistItems,
            notes
        } = req.body;

        if (!destinationCountry || !travelPurpose) {
            return res.status(400).json({
                success: false,
                message: 'Destination country and travel purpose are required.'
            });
        }

        const checklist = await ComplianceChecklist.create({
            user: req.user._id,
            destinationCountry,
            travelPurpose,
            checklistItems: checklistItems || [],
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Compliance checklist created successfully!',
            checklist
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create compliance checklist.',
            error: error.message
        });
    }
};

// Get All My Compliance Checklists
const getMyChecklists = async (req, res) => {
    try {
        const checklists = await ComplianceChecklist.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: checklists.length,
            checklists
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch compliance checklists.',
            error: error.message
        });
    }
};

// Update Compliance Checklist
const updateChecklist = async (req, res) => {
    try {
        const checklist = await ComplianceChecklist.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!checklist) {
            return res.status(404).json({
                success: false,
                message: 'Compliance checklist not found.'
            });
        }

        const allowedFields = [
            'destinationCountry',
            'travelPurpose',
            'checklistItems',
            'notes'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                checklist[field] = req.body[field];
            }
        });

        await checklist.save();

        res.status(200).json({
            success: true,
            message: 'Compliance checklist updated successfully!',
            checklist
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update compliance checklist.',
            error: error.message
        });
    }
};

// Delete Compliance Checklist
const deleteChecklist = async (req, res) => {
    try {
        const checklist = await ComplianceChecklist.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!checklist) {
            return res.status(404).json({
                success: false,
                message: 'Compliance checklist not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Compliance checklist deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete compliance checklist.',
            error: error.message
        });
    }
};

module.exports = {
    createChecklist,
    getMyChecklists,
    updateChecklist,
    deleteChecklist
};
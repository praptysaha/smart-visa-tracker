
const Passport = require('../models/Passport');

// @desc    Add a new passport
// @route   POST /api/passports
// @access  Private
const addPassport = async (req, res) => {
    try {
        const {
            fullName,
            passportNumber,
            country,
            nationality,
            dateOfBirth,
            issueDate,
            expiryDate,
            placeOfIssue
        } = req.body;

        if (
            !fullName ||
            !passportNumber ||
            !country ||
            !nationality ||
            !dateOfBirth ||
            !issueDate ||
            !expiryDate ||
            !placeOfIssue
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all passport details.'
            });
        }

        const dob = new Date(dateOfBirth);
        const issued = new Date(issueDate);
        const expires = new Date(expiryDate);

        if (
            isNaN(dob.getTime()) ||
            isNaN(issued.getTime()) ||
            isNaN(expires.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid dates.'
            });
        }

        if (dob >= issued || issued >= expires) {
            return res.status(400).json({
                success: false,
                message: 'Please check the date of birth, issue date and expiry date.'
            });
        }

        const existingPassport = await Passport.findOne({
            user: req.user.id,
            passportNumber: passportNumber.trim().toUpperCase()
        });

        if (existingPassport) {
            return res.status(409).json({
                success: false,
                message: 'This passport is already registered.'
            });
        }

        const passport = await Passport.create({
            user: req.user.id,
            fullName,
            passportNumber,
            country,
            nationality,
            dateOfBirth: dob,
            issueDate: issued,
            expiryDate: expires,
            placeOfIssue
        });

        res.status(201).json({
            success: true,
            message: 'Passport added successfully.',
            passport
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This passport is already registered.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to add passport.',
            error: error.message
        });
    }
};

// @desc    Get logged-in user's passports
// @route   GET /api/passports
// @access  Private
const getPassports = async (req, res) => {
    try {
        const passports = await Passport.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: passports.length,
            passports
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve passports.',
            error: error.message
        });
    }
};

// @desc    Get a single passport
// @route   GET /api/passports/:id
// @access  Private
const getPassportById = async (req, res) => {
    try {
        const passport = await Passport.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!passport) {
            return res.status(404).json({
                success: false,
                message: 'Passport not found.'
            });
        }

        res.status(200).json({
            success: true,
            passport
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve passport.',
            error: error.message
        });
    }
};

// @desc    Update a passport
// @route   PUT /api/passports/:id
// @access  Private
const updatePassport = async (req, res) => {
    try {
        const allowedFields = [
            'fullName',
            'passportNumber',
            'country',
            'nationality',
            'dateOfBirth',
            'issueDate',
            'expiryDate',
            'placeOfIssue'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update.'
            });
        }

        const passport = await Passport.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!passport) {
            return res.status(404).json({
                success: false,
                message: 'Passport not found.'
            });
        }

        Object.assign(passport, updates);

        if (
            passport.dateOfBirth >= passport.issueDate ||
            passport.issueDate >= passport.expiryDate
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please check the passport dates.'
            });
        }

        await passport.save();

        res.status(200).json({
            success: true,
            message: 'Passport updated successfully.',
            passport
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This passport number is already registered.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update passport.',
            error: error.message
        });
    }
};

// @desc    Delete a passport
// @route   DELETE /api/passports/:id
// @access  Private
const deletePassport = async (req, res) => {
    try {
        const passport = await Passport.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!passport) {
            return res.status(404).json({
                success: false,
                message: 'Passport not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Passport deleted successfully.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete passport.',
            error: error.message
        });
    }
};

module.exports = {
    addPassport,
    getPassports,
    getPassportById,
    updatePassport,
    deletePassport
};

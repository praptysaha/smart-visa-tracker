
const TravelHistory = require('../models/TravelHistory');
const Visa = require('../models/Visa');

// Add Travel History
const addTravelHistory = async (req, res) => {
    try {
        const {
            visa,
            destinationCountry,
            travelPurpose,
            departureDate,
            returnDate,
            entryType,
            notes,
            status
        } = req.body;

        if (
            !destinationCountry ||
            !travelPurpose ||
            !departureDate ||
            !returnDate
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required travel details.'
            });
        }

        const departure = new Date(departureDate);
        const returning = new Date(returnDate);

        if (
            Number.isNaN(departure.getTime()) ||
            Number.isNaN(returning.getTime()) ||
            returning < departure
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid travel dates.'
            });
        }

        if (visa) {
            const visaRecord = await Visa.findOne({
                _id: visa,
                user: req.user._id
            });

            if (!visaRecord) {
                return res.status(404).json({
                    success: false,
                    message: 'Selected visa was not found.'
                });
            }
        }

        const travel = await TravelHistory.create({
            user: req.user._id,
            visa: visa || null,
            destinationCountry,
            travelPurpose,
            departureDate: departure,
            returnDate: returning,
            entryType,
            notes,
            status
        });

        res.status(201).json({
            success: true,
            message: 'Travel history added successfully!',
            travel
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add travel history.',
            error: error.message
        });
    }
};

// Get My Travel History with Visa Usage Tracking
const getTravelHistory = async (req, res) => {
    try {
        const travels = await TravelHistory.find({
            user: req.user._id
        })
            .populate('visa', 'country visaType visaNumber')
            .sort({ departureDate: -1 });

        // Count completed trips for each linked visa
        const usageCounts = await TravelHistory.aggregate([
            {
                $match: {
                    user: req.user._id,
                    status: 'Completed',
                    visa: { $ne: null }
                }
            },
            {
                $group: {
                    _id: '$visa',
                    usageCount: { $sum: 1 }
                }
            }
        ]);

        const visaUsage = usageCounts.map((item) => ({
            visaId: item._id,
            usageCount: item.usageCount
        }));

        res.status(200).json({
            success: true,
            count: travels.length,
            travels,
            visaUsage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch travel history.',
            error: error.message
        });
    }
};

// Update Travel History
const updateTravelHistory = async (req, res) => {
    try {
        const travel = await TravelHistory.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!travel) {
            return res.status(404).json({
                success: false,
                message: 'Travel history not found.'
            });
        }

        const allowedFields = [
            'visa',
            'destinationCountry',
            'travelPurpose',
            'departureDate',
            'returnDate',
            'entryType',
            'notes',
            'status'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                travel[field] = req.body[field];
            }
        });

        if (travel.visa) {
            const visaRecord = await Visa.findOne({
                _id: travel.visa,
                user: req.user._id
            });

            if (!visaRecord) {
                return res.status(404).json({
                    success: false,
                    message: 'Selected visa was not found.'
                });
            }
        }

        const departure = new Date(travel.departureDate);
        const returning = new Date(travel.returnDate);

        if (
            Number.isNaN(departure.getTime()) ||
            Number.isNaN(returning.getTime()) ||
            returning < departure
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid travel dates.'
            });
        }

        await travel.save();

        res.status(200).json({
            success: true,
            message: 'Travel history updated successfully!',
            travel
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update travel history.',
            error: error.message
        });
    }
};

// Delete Travel History
const deleteTravelHistory = async (req, res) => {
    try {
        const travel = await TravelHistory.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!travel) {
            return res.status(404).json({
                success: false,
                message: 'Travel history not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Travel history deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete travel history.',
            error: error.message
        });
    }
};

module.exports = {
    addTravelHistory,
    getTravelHistory,
    updateTravelHistory,
    deleteTravelHistory
};


const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');

// Upload document
exports.uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select a document to upload.'
            });
        }

        const { documentName, documentType, description, expiryDate } = req.body;

        if (!documentName || !documentType) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: 'Document name and category are required.'
            });
        }

        const allowedTypes = [
            'Passport Copy',
            'Visa Copy',
            'Travel Insurance',
            'Vaccination Certificate',
            'Flight Ticket',
            'Hotel Booking',
            'Identity Proof',
            'Other'
        ];

        if (!allowedTypes.includes(documentType)) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: 'Invalid document category.'
            });
        }

        let parsedExpiryDate = null;

        if (expiryDate) {
            parsedExpiryDate = new Date(expiryDate);

            if (Number.isNaN(parsedExpiryDate.getTime())) {
                fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    success: false,
                    message: 'Invalid expiry date.'
                });
            }
        }

        const document = await Document.create({
            user: req.user.id,
            documentName,
            documentType,
            description: description || '',
            fileName: req.file.originalname,
            filePath: req.file.filename,
            fileType: req.file.mimetype,
            fileSize: req.file.size,
            expiryDate: parsedExpiryDate
        });

        res.status(201).json({
            success: true,
            message: 'Document uploaded successfully!',
            document
        });
    } catch (error) {
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: 'Failed to upload document.',
            error: error.message
        });
    }
};

// Get logged-in user's documents
exports.getDocuments = async (req, res) => {
    try {
        const documents = await Document.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: documents.length,
            documents
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch documents.',
            error: error.message
        });
    }
};

// Get a single document
exports.getDocumentById = async (req, res) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found.'
            });
        }

        res.status(200).json({
            success: true,
            document
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch document.',
            error: error.message
        });
    }
};

// Download a document
exports.downloadDocument = async (req, res) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found.'
            });
        }

        const filePath = path.resolve(
            __dirname,
            '../uploads/documents',
            document.filePath
        );

        const uploadDirectory = path.resolve(
            __dirname,
            '../uploads/documents'
        );

        if (
            !filePath.startsWith(uploadDirectory + path.sep) ||
            !fs.existsSync(filePath)
        ) {
            return res.status(404).json({
                success: false,
                message: 'Document file not found.'
            });
        }

        res.download(filePath, document.fileName);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to download document.',
            error: error.message
        });
    }
};

// Delete a document
exports.deleteDocument = async (req, res) => {
    try {
        const document = await Document.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found.'
            });
        }

        const filePath = path.resolve(
            __dirname,
            '../uploads/documents',
            document.filePath
        );

        const uploadDirectory = path.resolve(
            __dirname,
            '../uploads/documents'
        );

        if (
            filePath.startsWith(uploadDirectory + path.sep) &&
            fs.existsSync(filePath)
        ) {
            fs.unlinkSync(filePath);
        }

        res.status(200).json({
            success: true,
            message: 'Document deleted successfully!'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete document.',
            error: error.message
        });
    }
};

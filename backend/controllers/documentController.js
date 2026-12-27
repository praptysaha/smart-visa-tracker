
const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

const cloudinary = require('../config/cloudinary');

// Upload a file to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const publicId = `smart-visa-tracker/documents/${crypto.randomUUID()}${extension}`;

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'raw',
                type: 'authenticated',
                public_id: publicId,
                overwrite: false
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.end(file.buffer);
    });
};

// Upload document
exports.uploadDocument = async (req, res) => {
    let uploadedPublicId = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select a document to upload.'
            });
        }

        const {
            documentName,
            documentType,
            description,
            expiryDate
        } = req.body;

        if (!documentName || !documentType) {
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
            return res.status(400).json({
                success: false,
                message: 'Invalid document category.'
            });
        }

        let parsedExpiryDate = null;

        if (expiryDate) {
            parsedExpiryDate = new Date(expiryDate);

            if (Number.isNaN(parsedExpiryDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid expiry date.'
                });
            }
        }

        // Upload to private Cloudinary storage
        const uploadResult = await uploadToCloudinary(req.file);

        uploadedPublicId = uploadResult.public_id;

        const document = await Document.create({
            user: req.user.id,
            documentName,
            documentType,
            description: description || '',
            fileName: req.file.originalname,
            filePath: `cloudinary:${uploadResult.public_id}`,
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
        // Remove Cloudinary file if database save fails
        if (uploadedPublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedPublicId, {
                    resource_type: 'raw',
                    type: 'authenticated',
                    invalidate: true
                });
            } catch (cleanupError) {
                console.error('Cloudinary cleanup failed:', cleanupError.message);
            }
        }

        console.error('Document upload error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to upload document.'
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
        console.error('Fetch documents error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch documents.'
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
        console.error('Get document error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch document.'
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

        // Cloudinary document download
        if (document.filePath.startsWith('cloudinary:')) {
            const publicId = document.filePath.replace('cloudinary:', '');

            const extension = path.extname(document.fileName).slice(1);

            const downloadUrl = cloudinary.utils.private_download_url(
                publicId,
                extension,
                {
                    resource_type: 'raw',
                    type: 'authenticated',
                    expires_at: Math.floor(Date.now() / 1000) + 300
                }
            );

            const response = await fetch(downloadUrl);

            if (!response.ok || !response.body) {
                return res.status(404).json({
                    success: false,
                    message: 'Document file not found in cloud storage.'
                });
            }

            res.setHeader(
                'Content-Type',
                document.fileType || 'application/octet-stream'
            );

            res.setHeader(
                'Content-Disposition',
                `attachment; filename="${path.basename(document.fileName).replace(/["\\\r\n]/g, '_')}"`
            );

            res.setHeader('Content-Length', document.fileSize);

            await pipeline(
                Readable.fromWeb(response.body),
                res
            );

            return;
        }

        // Backward compatibility for old local documents
        const uploadDirectory = path.resolve(
            __dirname,
            '../uploads/documents'
        );

        const filePath = path.resolve(
            uploadDirectory,
            document.filePath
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

        return res.download(filePath, document.fileName);
    } catch (error) {
        console.error('Document download error:', error.message);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: 'Failed to download document.'
            });
        } else {
            res.destroy(error);
        }
    }
};

// Delete a document
exports.deleteDocument = async (req, res) => {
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

        // Delete from Cloudinary
        if (document.filePath.startsWith('cloudinary:')) {
            const publicId = document.filePath.replace('cloudinary:', '');

            await cloudinary.uploader.destroy(publicId, {
                resource_type: 'raw',
                type: 'authenticated',
                invalidate: true
            });
        } else {
            // Delete old local file
            const uploadDirectory = path.resolve(
                __dirname,
                '../uploads/documents'
            );

            const filePath = path.resolve(
                uploadDirectory,
                document.filePath
            );

            if (
                filePath.startsWith(uploadDirectory + path.sep) &&
                fs.existsSync(filePath)
            ) {
                fs.unlinkSync(filePath);
            }
        }

        await document.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Document deleted successfully!'
        });
    } catch (error) {
        console.error('Document delete error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to delete document.'
        });
    }
};

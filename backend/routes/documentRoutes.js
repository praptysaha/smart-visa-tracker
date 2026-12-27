
const express = require('express');
const router = express.Router();

const {
    uploadDocument,
    getDocuments,
    getDocumentById,
    downloadDocument,
    deleteDocument
} = require('../controllers/documentController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All document routes require login
router.use(protect);

// Upload document with error handling
router.post('/', (req, res, next) => {
    upload.single('document')(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
}, uploadDocument);

// Get all documents
router.get('/', getDocuments);

// Download document
router.get('/:id/download', downloadDocument);

// Get document details
router.get('/:id', getDocumentById);

// Delete document
router.delete('/:id', deleteDocument);

module.exports = router;

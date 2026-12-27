
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Document upload directory
const uploadDir = path.join(__dirname, '../uploads/documents');

fs.mkdirSync(uploadDir, { recursive: true });

// File storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${crypto.randomBytes(16).toString('hex')}${extension}`;

        cb(null, uniqueName);
    }
});

// Allowed file types
const allowedTypes = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png'
};

// File validation
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedTypes[extension] === file.mimetype) {
        return cb(null, true);
    }

    cb(new Error('Only PDF, JPG, and PNG files are allowed.'));
};

// Upload configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;

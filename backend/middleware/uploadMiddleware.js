const multer = require('multer');
const path = require('path');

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

// Memory storage configuration
const storage = multer.memoryStorage();

// Upload configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
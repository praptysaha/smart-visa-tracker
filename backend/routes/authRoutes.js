
const express = require('express');
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUserProfile,
    changePassword,
    forgotPassword,
    resetPassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const { rateLimit } = require('express-rate-limit');

// Registration Rate Limiter
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many registration attempts. Please try again after one hour.'
    }
});

// Login Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again after 15 minutes.'
    }
});

// Forgot Password Rate Limiter
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many password reset requests. Please try again after 15 minutes.'
    }
});

// Registration Route
router.post('/register', registerLimiter, registerUser);

// Login Route
router.post('/login', loginLimiter, loginUser);

// Forgot Password Route
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);

// Reset Password Route
router.put('/reset-password/:token', resetPassword);

// Protected Profile Route
router.get('/profile', protect, getUserProfile);

// Change Password Route
router.put('/change-password', protect, changePassword);

module.exports = router;


const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const helmet = require('helmet');

// Routes
const authRoutes = require('./routes/authRoutes');
const passportRoutes = require('./routes/passportRoutes');
const visaRoutes = require('./routes/visaRoutes');
const documentRoutes = require('./routes/documentRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const emailNotificationRoutes = require('./routes/emailNotificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const travelHistoryRoutes = require('./routes/travelHistoryRoutes');
const complianceChecklistRoutes = require('./routes/complianceChecklistRoutes');
const vaccinationRoutes = require('./routes/vaccinationRoutes');
const insuranceRoutes = require('./routes/insuranceRoutes');
const visaRenewalRoutes = require('./routes/visaRenewalRoutes');

const startReminderScheduler = require('./utils/reminderScheduler');

const app = express();

// Security Middleware
app.use(helmet());

// CORS Configuration
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Request Size Limits
app.use(express.json({
    limit: '10kb'
}));

app.use(express.urlencoded({
    extended: true,
    limit: '10kb'
}));

// Authentication Routes
app.use('/api/auth', authRoutes);

// Passport Management Routes
app.use('/api/passports', passportRoutes);

// Visa Management Routes
app.use('/api/visas', visaRoutes);

// Document Management Routes
app.use('/api/documents', documentRoutes);

// Reminder Management Routes
app.use('/api/reminders', reminderRoutes);

// Email Notification Routes
app.use('/api/email-notifications', emailNotificationRoutes);

// Dashboard Analytics Routes
app.use('/api/analytics', analyticsRoutes);

// Travel History Management Routes
app.use('/api/travel-history', travelHistoryRoutes);

// Visa Renewal History Routes
app.use('/api/visa-renewals', visaRenewalRoutes);

// Compliance Checklist Routes
app.use('/api/compliance-checklists', complianceChecklistRoutes);

// Vaccination Management Routes
app.use('/api/vaccinations', vaccinationRoutes);

// Travel Insurance Management Routes
app.use('/api/insurances', insuranceRoutes);

// Health Check API
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Smart Visa Tracker API is working!',
        project: 'Smart Visa & Travel Document Tracker',
        database: mongoose.connection.readyState === 1
            ? 'Connected'
            : 'Disconnected'
    });
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// MongoDB Connection and Server Startup
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        // Start Daily Reminder Scheduler
        startReminderScheduler();

        // Start Express Server
        app.listen(PORT, () => {
            console.log(`Smart Visa Tracker Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB Connection Error:', error.message);
        process.exit(1);
    });


const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

transporter.verify()
    .then(() => {
        console.log('Email Server Connected Successfully!');
    })
    .catch((error) => {
        console.error('Email Connection Failed:', error.message);
    });

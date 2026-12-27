# Smart Visa & Travel Document Tracker

A full-stack web application that helps travelers manage passports, visas, travel documents, expiry reminders, and travel records.

## Live Demo

- Frontend: https://smart-visa-tracker-murex.vercel.app
- Backend: https://smart-visa-tracker-95ux.onrender.com
- API Health: https://smart-visa-tracker-95ux.onrender.com/api/health

## Features

- User Registration and Login
- JWT Authentication
- Password Change and Reset
- Passport Management
- Visa Management
- Travel Document Upload and Download
- Automatic Expiry Reminders (90, 60 and 30 days)
- Email Notifications
- Dashboard Analytics
- Travel History
- Destination Preparation Checklists
- Vaccination Records
- Travel Insurance
- Visa Renewal History
- Potential Visa Overstay Warnings

## Technology Stack

### Frontend
- React 19
- Vite
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Nodemailer
- Multer
- Helmet

## Installation

Clone the repository:

    git clone https://github.com/praptysaha/smart-visa-tracker.git

    cd smart-visa-tracker

Backend setup:

    cd backend
    npm install
    npm run dev

Frontend setup (in another terminal):

    cd frontend
    npm install
    npm run dev

## Environment Variables

Create backend/.env with your own values:

    PORT=5000
    MONGODB_URI=your_mongodb_connection_string
    JWT_SECRET=your_secure_jwt_secret
    EMAIL_USER=your_email_address
    EMAIL_APP_PASSWORD=your_email_app_password
    FRONTEND_URL=http://localhost:5173

Create frontend/.env with:

    VITE_API_URL=http://localhost:5000/api

Never commit environment files or expose credentials.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Note: Uploaded documents currently use backend file storage. Temporary hosting filesystems may not retain uploaded files permanently. Persistent external storage should be configured before relying on production uploads.

## Disclaimer

This application is for personal travel document organization. It does not provide legal or immigration advice or verify official government requirements. Always check requirements with the relevant authorities.

## Author

Prapty Saha

## License

Educational and portfolio project.

# Smart Visa & Travel Document Tracker

A full-stack web application that helps travelers manage passports, visas, travel documents, expiry reminders, travel insurance, vaccination records, and travel history in one place.

## Live Demo

- **Frontend:** https://smart-visa-tracker-murex.vercel.app
- **Backend:** https://smart-visa-tracker-95ux.onrender.com
- **API Health:** https://smart-visa-tracker-95ux.onrender.com/api/health
- **GitHub Repository:** https://github.com/praptysaha/smart-visa-tracker

## Features

- User Registration and Login
- JWT Authentication
- Password Change and Reset
- Passport Management
- Visa Management
- Secure Travel Document Upload, Download and Delete
- Cloudinary Authenticated Document Storage
- Automatic Expiry Reminders (90, 60 and 30 days)
- Email Notifications
- Dashboard Analytics
- Travel History and Visa Usage
- Destination Preparation Checklists
- Vaccination Records
- Travel Insurance Management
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
- Cloudinary
- Helmet
- Express Rate Limit

## Document Storage

- Uploaded documents are stored using Cloudinary authenticated storage.
- Supported formats: PDF, JPG, JPEG and PNG.
- Maximum upload size: 5 MB.
- Document metadata is stored in MongoDB.
- Downloads use short-lived signed URLs through the authenticated backend.
- Deleting a document also removes its Cloudinary file.
- Previously uploaded local files are not automatically migrated to Cloudinary. Files on temporary hosting storage may not remain available after a restart or redeployment.

**Privacy Note:** Do not upload sensitive real travel documents unless you have reviewed the storage provider's privacy policy, terms, and applicable data-protection requirements.

## Installation

Clone the repository:

```bash
git clone https://github.com/praptysaha/smart-visa-tracker.git
cd smart-visa-tracker
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Environment Variables

Create `backend/.env` with your own credentials:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
EMAIL_USER=your_email_address
EMAIL_APP_PASSWORD=your_email_app_password
FRONTEND_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files or expose credentials. Use your own environment variables for deployment.

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Document Storage:** Cloudinary

## Disclaimer

This application is designed for personal travel document organization and tracking. It does not provide legal or immigration advice, verify official government requirements, or guarantee visa eligibility. Always confirm travel and immigration requirements with the relevant official authorities.

## Author

Prapty Saha

## License

Educational and portfolio project.

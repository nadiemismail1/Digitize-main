# Campus Events & Perks Platform

A full-stack web application for managing campus events, user roles, and perks. Built with React (frontend) and Node.js/Express (backend) with MongoDB database.

## 🚀 Features

- **User Registration & Authentication**: JWT-based authentication with role-based access control
- **Role Management**: Support for Students, Staff, TAs, Professors, Vendors, Admins, and Events Office
- **Admin Dashboard**: User verification and account management
- **Events Office Dashboard**: Event management capabilities
- **Responsive Design**: Modern UI built with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Joi** for validation
- **Nodemailer** for email functionality

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Digitize
```

### 2. Install Dependencies

Install server dependencies:
```bash
cd server
npm install
```

Install client dependencies:
```bash
cd ../client
npm install
```

### 3. Environment Configuration

Create a `.env` file in the `server` directory:

```bash
cd ../server
touch .env
```

Add the following environment variables to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=8618f3c9f2d85ebdd7a0571890a217ca4f25e6cdc606b12ab1b3d4904b14492f1e5744a1892bf4b2f92e958b6c44f176c18c44aa1c4685d52d3d0c44ca04957a
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=4000
API_BASE_URL=http://localhost:4000
CLIENT_URL=http://localhost:5001

# Database Configuration
MONGO_URI=mongodb://localhost:27017/test

# Email Configuration (SMTP) - Update with your email settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
MAIL_FROM=your-email@gmail.com

# Admin Seeding (for initial admin user)
SEED_ADMIN_EMAIL=admin@guc.edu.eg
SEED_ADMIN_PASSWORD=admin123

# Events Office Seeding
SEED_EVENTS_EMAIL=events@guc.edu.eg
SEED_EVENTS_PASSWORD=events123
```

### 4. Database Setup

#### Install MongoDB (macOS with Homebrew)
```bash
brew tap mongodb/brew
brew install mongodb-community
```

#### Start MongoDB Service
```bash
brew services start mongodb/brew/mongodb-community
```

#### Alternative: Manual MongoDB Start
```bash
mongod --dbpath /usr/local/var/mongodb --logpath /usr/local/var/log/mongodb/mongo.log --fork
```

### 5. Seed Initial Data

Create the initial admin and events office users:

```bash
cd server
npm run seed:admin
```

This will create:
- **Admin User**: `admin@guc.edu.eg` / `admin123`
- **Events Office User**: `events@guc.edu.eg` / `events123`

## 🚀 Running the Application

### Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:4000`

### Start the Frontend Client

Open a new terminal and run:

```bash
cd client
npm run dev
```

The client will start on `http://localhost:5001`

## 🌐 Access the Application

- **Frontend**: http://localhost:5001
- **Backend API**: http://localhost:4000
- **API Health Check**: http://localhost:4000/api/health

## 👥 User Roles & Login Credentials

### Pre-configured Accounts

| Role | Email | Password | Access |
|------|-------|----------|---------|
| Admin | `admin@guc.edu.eg` | `admin123` | Full admin dashboard |
| Events Office | `events@guc.edu.eg` | `events123` | Events office dashboard |

### User Registration Flow

1. **Regular Users**: Register through the main registration form
2. **Verification**: New users require admin approval
3. **Email Verification**: Users receive verification emails after admin approval
4. **Login**: Verified users can login and access their role-specific dashboards

## 📁 Project Structure

```
Digitize/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context (Auth)
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── api.js          # API configuration
│   │   └── styles.css      # Global styles
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Database & email config
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── scripts/        # Database seeding
│   │   ├── app.js          # Express app setup
│   │   └── index.js        # Server entry point
│   ├── .env                # Environment variables
│   └── package.json
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/verify-email` - Email verification

### Admin Only
- `GET /api/auth/pending` - Get pending user verifications
- `POST /api/auth/verify` - Verify and assign user roles
- `GET /api/auth/admins` - List admin/events office accounts
- `POST /api/auth/create-admin` - Create admin/events office account
- `DELETE /api/auth/delete-admin/:userId` - Delete admin/events office account

### Perks (if implemented)
- `GET /api/perks` - Get all perks
- `POST /api/perks` - Create new perk
- `PUT /api/perks/:id` - Update perk
- `DELETE /api/perks/:id` - Delete perk

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running: `brew services start mongodb/brew/mongodb-community`
   - Check if the port 27017 is available

2. **Port Already in Use**
   - Kill existing processes: `lsof -ti:4000 | xargs kill -9`
   - Or change the PORT in your `.env` file

3. **JWT Secret Error**
   - Ensure the `.env` file exists in the server directory
   - Verify the JWT_SECRET is properly set

4. **Email Configuration**
   - Update SMTP settings in `.env` for email functionality
   - For Gmail, use App Passwords instead of regular passwords

### Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Seed admin data
npm run seed:admin
```

## 📝 Development Notes

- The application uses JWT tokens for authentication
- All admin/events office accounts are automatically email verified
- Regular users require admin approval before they can login
- The frontend runs on port 5001, backend on port 4000
- MongoDB database name: `test`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📞 Support

If you encounter any issues during setup, please:

1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Ensure MongoDB is running
4. Check that all environment variables are set correctly
5. Contact the development team for assistance

---

**Happy Coding! 🎉**
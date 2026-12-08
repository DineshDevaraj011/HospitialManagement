# CarePulse Hospital Management System (MERN Stack)

Full-stack Hospital Website & Management System built with **React.js (Vite)**, **Express.js**, and **MongoDB (Mongoose)**.

## Project Structure

```text
Health Management/
├── client/                         # React.js + Vite frontend
│   ├── src/
│   │   ├── api/client.js           # Axios instance with JWT interceptor
│   │   ├── components/             # Navbar, Footer, ProtectedRoute
│   │   ├── context/AuthContext.jsx # Auth state & login/register/logout
│   │   ├── pages/
│   │   │   ├── public/             # Home, About, Departments, Doctors, Services, Packages, Emergency, Gallery, News, Testimonials, Careers, Contact, FAQ, Privacy, Terms
│   │   │   ├── auth/               # Login, Register, Forgot / Reset Password
│   │   │   ├── patient/            # Dashboard, Book Appointment, My Appointments, Medical Records, Labs & Bills, Profile
│   │   │   ├── doctor/             # Today's Appointments, Schedule & Leaves, Patients & Details, Add Prescription
│   │   │   └── admin/              # Dashboard, People, Appointments, Billing, Content, Inpatient/Beds, Pharmacy, Labs, Staff
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                         # Express.js + MongoDB backend
    ├── src/
    │   ├── config/db.js
    │   ├── middleware/             # JWT auth & role authorization, error handler
    │   ├── models/                 # User, Department, Doctor, Appointment, MedicalRecord, LabReport, Bill, Content, HospitalOps
    │   ├── routes/                 # authRoutes, publicRoutes, appointmentRoutes, clinicalRoutes, doctorRoutes, adminRoutes
    │   ├── seed/seedData.js        # Sample data & demo users
    │   └── server.js
    ├── .env.example
    └── package.json
```

## Quick Start

1. **Backend (`server/`)**:
   ```bash
   cd server
   npm install
   npm run seed      # Requires MongoDB running on MONGO_URI
   npm run dev
   ```

2. **Frontend (`client/`)**:
   ```bash
   cd client
   npm install
   npm run dev
   ```

## Demo Credentials (after running `npm run seed`)
- **Admin:** `admin@carepulse.org` / `password123`
- **Doctor:** `doctor@carepulse.org` / `password123`
- **Patient:** `patient@carepulse.org` / `password123`

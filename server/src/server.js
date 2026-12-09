import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import clinicalRoutes from './routes/clinicalRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'https://hospitial-management-client.vercel.app',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim()) : []),
];

const app = express();
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /\.vercel\.app$/.test(origin) ||
        /\.onrender\.com$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    service: 'CarePulse Hospital Management API',
    db: states[mongoose.connection.readyState] || 'unknown',
    hasMongoUri: Boolean(process.env.MONGO_URI),
  });
});

app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    try {
      await dbReady;
    } catch {
      // handled below
    }
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: process.env.MONGO_URI
        ? 'Database connection is not ready. Check MongoDB Atlas Network Access (0.0.0.0/0).'
        : 'MONGO_URI is not configured on the server. Add MONGO_URI in Render Environment Variables.',
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/clinical', clinicalRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5050;

const dbReady = connectDB().catch((err) => {
  console.error('Failed to connect to MongoDB:', err.message);
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI environment variable is not set! Add MONGO_URI in Render Environment Variables.');
  } else {
    console.error('Check MongoDB Atlas Network Access (allow 0.0.0.0/0) and credentials.');
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default async function handler(req, res) {
  await dbReady;
  return app(req, res);
}

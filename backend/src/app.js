import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/error.middleware.js';

// Route imports
import { attachGuestUser } from './middleware/auth.middleware.js';
import discoveryRoutes from './routes/discovery.routes.js';
import libraryRoutes from './routes/library.routes.js';

export const createApp = () => {
  const app = express();

  // Security headers with Helmet
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    })
  );

  // CORS configuration (supports local dev, configured origins, and Vercel deployments)
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          origin.endsWith('.vercel.app')
        ) {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token'],
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Ensure MongoDB connection is initialized in serverless environments
  app.use(async (req, res, next) => {
    if (mongoose.connection.readyState === 0) {
      await connectDB();
    }
    next();
  });

  // Health check endpoint
  app.get('/api/v1/health', (req, res) => {
    const readyState = mongoose.connection.readyState;
    const dbStatus = readyState === 1 ? 'connected' : readyState === 2 ? 'connecting' : 'disconnected';

    res.status(200).json({
      success: true,
      data: {
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        mongodb: {
          readyState,
          status: dbStatus,
        },
      },
    });
  });

  // Mount API endpoints
  app.use('/api/v1', attachGuestUser);
  app.use('/api/v1', discoveryRoutes);
  app.use('/api/v1', libraryRoutes);

  // Global Error Handler
  app.use(errorHandler);

  return app;
};

const app = createApp();
export default app;

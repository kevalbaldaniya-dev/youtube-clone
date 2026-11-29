import mongoose from 'mongoose';
import { env } from './env.js';

let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  // On Vercel, a localhost URI cannot connect; avoid hanging requests waiting on 127.0.0.1
  const isLocalUri =
    env.MONGODB_URI.includes('127.0.0.1') || env.MONGODB_URI.includes('localhost');
  if (process.env.VERCEL && isLocalUri) {
    console.warn('[MongoDB] Skipping localhost MONGODB_URI on Vercel. Set a cloud MONGODB_URI in Vercel Environment Variables.');
    return false;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  cachedPromise = mongoose
    .connect(env.MONGODB_URI, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
    })
    .then((conn) => {
      console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host} (${conn.connection.name})`);
      return true;
    })
    .catch((error) => {
      console.error(`[MongoDB] Connection error: ${error.message}`);
      cachedPromise = null;
      return false;
    });

  return cachedPromise;
};

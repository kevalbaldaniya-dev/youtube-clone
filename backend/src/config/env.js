import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/framedeck'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  JWT_ACCESS_SECRET: z.string().default('framedeck_access_super_secret_key_2026_jwt'),
  JWT_REFRESH_SECRET: z.string().default('framedeck_refresh_super_secret_key_2026_jwt'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  YOUTUBE_API_KEY: z.string().default('AIzaSyBCkYiGz41u_V-pzswTaAZsNwhJGcXGfCI'),
  YOUTUBE_DAILY_QUOTA_LIMIT: z.coerce.number().default(10000),
});

export const env = envSchema.parse(process.env);

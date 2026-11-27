import { env } from './env.js';

export const youtubeConfig = {
  apiKey: env.YOUTUBE_API_KEY,
  baseUrl: 'https://www.googleapis.com/youtube/v3',
  dailyQuotaLimit: env.YOUTUBE_DAILY_QUOTA_LIMIT,
  cacheTTL: {
    videoDetails: 1000 * 60 * 60, // 1 hour
    homeFeed: 1000 * 60 * 30, // 30 minutes
    search: 1000 * 60 * 15, // 15 minutes
    channels: 1000 * 60 * 60 * 2, // 2 hours
  },
  quotaCost: {
    search: 100,
    videos: 1,
    channels: 1,
    playlistItems: 1,
  },
};

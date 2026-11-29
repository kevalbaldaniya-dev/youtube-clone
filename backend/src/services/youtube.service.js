import axios from 'axios';
import mongoose from 'mongoose';
import { youtubeConfig } from '../config/youtube.js';
import { ApiQuotaLog } from '../models/ApiQuotaLog.model.js';
import { AppError } from '../utils/AppError.js';

class YouTubeService {
  constructor() {
    this.cache = new Map();
    this.inFlightRequests = new Map();
  }

  getTodayDateString() {
    return new Date().toISOString().split('T')[0];
  }

  async trackQuota(endpoint, cost) {
    if (mongoose.connection.readyState !== 1) {
      return;
    }

    try {
      const today = this.getTodayDateString();
      const existing = await ApiQuotaLog.findOne({ date: today }).sort({ createdAt: -1 });
      const currentUnits = existing ? existing.totalDailyUnits : 0;

      if (currentUnits + cost > youtubeConfig.dailyQuotaLimit) {
        console.warn(`[YouTube Quota] Daily quota limit reached: ${currentUnits}/${youtubeConfig.dailyQuotaLimit}`);
      }

      await ApiQuotaLog.create({
        date: today,
        endpoint,
        cost,
        totalDailyUnits: currentUnits + cost,
      });
    } catch (err) {
      console.error('[YouTube Quota] Failed to record quota log:', err.message);
    }
  }

  async requestWithCacheAndDedupe(cacheKey, ttl, cost, requestFn) {
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }

    if (this.inFlightRequests.has(cacheKey)) {
      return this.inFlightRequests.get(cacheKey);
    }

    const promise = (async () => {
      try {
        await this.trackQuota(cacheKey.split(':')[0], cost);
        const data = await requestFn();
        this.cache.set(cacheKey, {
          data,
          expiresAt: Date.now() + ttl,
        });
        return data;
      } finally {
        this.inFlightRequests.delete(cacheKey);
      }
    })();

    this.inFlightRequests.set(cacheKey, promise);
    return promise;
  }

  // Batch fetch channel avatars for video list
  async getBatchChannelAvatars(channelIds = []) {
    const uniqueIds = Array.from(new Set(channelIds.filter(Boolean)));
    if (uniqueIds.length === 0) return {};

    const avatarMap = {};
    const missingIds = [];

    for (const cid of uniqueIds) {
      const cached = this.cache.get(`channel:avatar:${cid}`);
      if (cached && Date.now() < cached.expiresAt) {
        avatarMap[cid] = cached.data;
      } else {
        missingIds.push(cid);
      }
    }

    if (missingIds.length > 0) {
      try {
        const chunkSize = 50;
        for (let i = 0; i < missingIds.length; i += chunkSize) {
          const slice = missingIds.slice(i, i + chunkSize);
          const response = await axios.get(`${youtubeConfig.baseUrl}/channels`, {
            params: {
              part: 'snippet',
              id: slice.join(','),
              key: youtubeConfig.apiKey,
            },
          });

          for (const item of response.data.items || []) {
            const avatarUrl =
              item.snippet?.thumbnails?.medium?.url ||
              item.snippet?.thumbnails?.default?.url ||
              '';
            avatarMap[item.id] = avatarUrl;
            this.cache.set(`channel:avatar:${item.id}`, {
              data: avatarUrl,
              expiresAt: Date.now() + 1000 * 60 * 60 * 6, // 6 hour cache
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch batch channel avatars:', err.message);
      }
    }

    return avatarMap;
  }

  // Home Popular / Trending Feed
  async getMostPopularVideos(regionCode = 'US', maxResults = 24, pageToken) {
    const cacheKey = `videos:mostPopular:${regionCode}:${maxResults}:${pageToken || ''}`;
    return this.requestWithCacheAndDedupe(
      cacheKey,
      youtubeConfig.cacheTTL.homeFeed,
      youtubeConfig.quotaCost.videos,
      async () => {
        const response = await axios.get(`${youtubeConfig.baseUrl}/videos`, {
          params: {
            part: 'snippet,contentDetails,statistics',
            chart: 'mostPopular',
            regionCode,
            maxResults,
            pageToken,
            key: youtubeConfig.apiKey,
          },
        });
        return response.data;
      }
    );
  }

  // Search Videos with filters
  async searchVideos({ q, categoryId, order = 'relevance', duration, pageToken, maxResults = 20 }) {
    const cacheKey = `search:${q || ''}:${categoryId || ''}:${order}:${duration || ''}:${pageToken || ''}:${maxResults}`;
    return this.requestWithCacheAndDedupe(
      cacheKey,
      youtubeConfig.cacheTTL.search,
      youtubeConfig.quotaCost.search,
      async () => {
        const params = {
          part: 'snippet',
          type: 'video',
          q: q || undefined,
          videoCategoryId: categoryId || undefined,
          order,
          pageToken,
          maxResults,
          key: youtubeConfig.apiKey,
        };

        if (duration && ['short', 'medium', 'long'].includes(duration)) {
          params.videoDuration = duration;
        }

        const response = await axios.get(`${youtubeConfig.baseUrl}/search`, { params });
        const videoIds = (response.data.items || []).map((i) => i.id?.videoId).filter(Boolean);

        if (videoIds.length > 0) {
          const detailsResponse = await axios.get(`${youtubeConfig.baseUrl}/videos`, {
            params: {
              part: 'snippet,contentDetails,statistics,status',
              id: videoIds.join(','),
              key: youtubeConfig.apiKey,
            },
          });
          return {
            items: detailsResponse.data.items,
            nextPageToken: response.data.nextPageToken,
            prevPageToken: response.data.prevPageToken,
            pageInfo: response.data.pageInfo,
          };
        }

        return response.data;
      }
    );
  }

  // Single Video Details + Embeddability
  async getVideoDetails(videoId) {
    const cacheKey = `videos:details:${videoId}`;
    return this.requestWithCacheAndDedupe(
      cacheKey,
      youtubeConfig.cacheTTL.videoDetails,
      youtubeConfig.quotaCost.videos,
      async () => {
        const response = await axios.get(`${youtubeConfig.baseUrl}/videos`, {
          params: {
            part: 'snippet,contentDetails,statistics,status',
            id: videoId,
            key: youtubeConfig.apiKey,
          },
        });

        const item = response.data.items?.[0];
        if (!item) {
          throw new AppError('Video not found or is private/deleted', 404, 'VIDEO_NOT_FOUND');
        }

        // Fetch channel avatar as well
        let channelAvatar = '';
        if (item.snippet.channelId) {
          try {
            const channelRes = await axios.get(`${youtubeConfig.baseUrl}/channels`, {
              params: {
                part: 'snippet',
                id: item.snippet.channelId,
                key: youtubeConfig.apiKey,
              },
            });
            channelAvatar = channelRes.data.items?.[0]?.snippet?.thumbnails?.medium?.url || '';
          } catch (e) {}
        }

        return {
          id: item.id,
          title: item.snippet.title,
          description: item.snippet.description,
          channelTitle: item.snippet.channelTitle,
          channelId: item.snippet.channelId,
          channelAvatar,
          publishedAt: item.snippet.publishedAt,
          thumbnail:
            item.snippet.thumbnails?.maxres?.url ||
            item.snippet.thumbnails?.high?.url ||
            item.snippet.thumbnails?.medium?.url,
          duration: item.contentDetails?.duration,
          viewCount: Number(item.statistics?.viewCount || 0),
          embeddable: item.status?.embeddable !== false,
          privacyStatus: item.status?.privacyStatus,
          tags: item.snippet.tags || [],
          categoryId: item.snippet.categoryId,
        };
      }
    );
  }

  // Channel details
  async getChannelDetails(channelId) {
    const cacheKey = `channels:details:${channelId}`;
    return this.requestWithCacheAndDedupe(
      cacheKey,
      youtubeConfig.cacheTTL.channels,
      youtubeConfig.quotaCost.channels,
      async () => {
        const response = await axios.get(`${youtubeConfig.baseUrl}/channels`, {
          params: {
            part: 'snippet,contentDetails,statistics,brandingSettings',
            id: channelId,
            key: youtubeConfig.apiKey,
          },
        });

        const item = response.data.items?.[0];
        if (!item) {
          throw new AppError('Channel not found', 404, 'CHANNEL_NOT_FOUND');
        }

        return {
          id: item.id,
          title: item.snippet.title,
          description: item.snippet.description,
          customUrl: item.snippet.customUrl,
          publishedAt: item.snippet.publishedAt,
          avatar: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
          banner: item.brandingSettings?.image?.bannerExternalUrl || '',
          subscriberCount: Number(item.statistics?.subscriberCount || 0),
          videoCount: Number(item.statistics?.videoCount || 0),
          viewCount: Number(item.statistics?.viewCount || 0),
          uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads,
        };
      }
    );
  }

  // Channel uploads
  async getChannelUploads(playlistId, pageToken, maxResults = 24) {
    const cacheKey = `playlistItems:${playlistId}:${pageToken || ''}:${maxResults}`;
    return this.requestWithCacheAndDedupe(
      cacheKey,
      youtubeConfig.cacheTTL.channels,
      youtubeConfig.quotaCost.playlistItems,
      async () => {
        const response = await axios.get(`${youtubeConfig.baseUrl}/playlistItems`, {
          params: {
            part: 'snippet,contentDetails',
            playlistId,
            pageToken,
            maxResults,
            key: youtubeConfig.apiKey,
          },
        });
        return response.data;
      }
    );
  }
}

export const youtubeService = new YouTubeService();

import { Router } from 'express';
import { discoveryService } from '../services/discovery.service.js';
import { youtubeService } from '../services/youtube.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Feed / Home Discovery
router.get(
  '/videos',
  asyncHandler(async (req, res) => {
    const { category, pageToken } = req.query;
    const data = await discoveryService.getHomeFeed(req.userId, category, pageToken);
    res.json({ success: true, ...data });
  })
);

// Search Videos
router.get(
  '/videos/search',
  asyncHandler(async (req, res) => {
    const { q, category, sortBy, order, pageToken, duration } = req.query;
    const data = await youtubeService.searchVideos({
      q,
      categoryId: category,
      order: sortBy === 'date' ? 'date' : sortBy === 'views' ? 'viewCount' : 'relevance',
      duration,
      pageToken,
    });

    const channelIds = (data.items || []).map((item) => item.snippet?.channelId).filter(Boolean);
    const avatarMap = await youtubeService.getBatchChannelAvatars(channelIds);

    const formatted = (data.items || []).map((item) => {
      const channelId = item.snippet?.channelId;
      return {
        id: item.id?.videoId || item.id,
        title: item.snippet?.title,
        description: item.snippet?.description,
        channelTitle: item.snippet?.channelTitle,
        channelId,
        channelAvatar: avatarMap[channelId] || '',
        publishedAt: item.snippet?.publishedAt,
        duration: item.contentDetails?.duration,
        viewCount: Number(item.statistics?.viewCount || 0),
        thumbnail:
          item.snippet?.thumbnails?.maxres?.url ||
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url,
      };
    });

    res.json({
      success: true,
      videos: formatted,
      nextPageToken: data.nextPageToken,
      prevPageToken: data.prevPageToken,
      pageInfo: data.pageInfo,
    });
  })
);

// Single Video Details
router.get(
  '/videos/:videoId',
  asyncHandler(async (req, res) => {
    const video = await youtubeService.getVideoDetails(req.params.videoId);
    res.json({ success: true, video });
  })
);

// Related Videos Discovery
router.get(
  '/videos/:videoId/related',
  asyncHandler(async (req, res) => {
    const video = await youtubeService.getVideoDetails(req.params.videoId);
    const related = await youtubeService.searchVideos({
      q: video.channelTitle || 'cinema',
      maxResults: 12,
    });

    const channelIds = (related.items || []).map((item) => item.snippet?.channelId).filter(Boolean);
    const avatarMap = await youtubeService.getBatchChannelAvatars(channelIds);

    const formatted = (related.items || [])
      .filter((i) => (i.id?.videoId || i.id) !== req.params.videoId)
      .map((item) => {
        const channelId = item.snippet?.channelId;
        return {
          id: item.id?.videoId || item.id,
          title: item.snippet?.title,
          channelTitle: item.snippet?.channelTitle,
          channelId,
          channelAvatar: avatarMap[channelId] || '',
          publishedAt: item.snippet?.publishedAt,
          duration: item.contentDetails?.duration,
          viewCount: Number(item.statistics?.viewCount || 0),
          thumbnail:
            item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url,
        };
      });

    res.json({ success: true, videos: formatted });
  })
);

// Channel Profile
router.get(
  '/channels/:channelId',
  asyncHandler(async (req, res) => {
    const channel = await youtubeService.getChannelDetails(req.params.channelId);
    res.json({ success: true, channel });
  })
);

// Channel Uploads
router.get(
  '/channels/:channelId/videos',
  asyncHandler(async (req, res) => {
    const channel = await youtubeService.getChannelDetails(req.params.channelId);
    if (!channel.uploadsPlaylistId) {
      return res.json({ success: true, videos: [] });
    }

    const uploads = await youtubeService.getChannelUploads(channel.uploadsPlaylistId);
    const videos = (uploads.items || []).map((item) => ({
      id: item.contentDetails?.videoId || item.snippet?.resourceId?.videoId,
      title: item.snippet?.title,
      description: item.snippet?.description,
      channelAvatar: channel.avatar || '',
      publishedAt: item.snippet?.publishedAt,
      thumbnail:
        item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url,
    }));

    res.json({ success: true, videos });
  })
);

export default router;

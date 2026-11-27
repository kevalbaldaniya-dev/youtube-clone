import { youtubeService } from './youtube.service.js';

export const discoveryService = {
  getHomeFeed: async (userId, category = 'All', pageToken) => {
    let ytData;

    // If "All" or empty, fetch most popular trending feed
    if (!category || category === 'All') {
      ytData = await youtubeService.getMostPopularVideos('US', 24, pageToken);
    } else {
      // Query YouTube API with category topic keywords (e.g. Movies, Music & Songs, Entertainment, News, Finance, Education)
      ytData = await youtubeService.searchVideos({
        q: category,
        order: 'relevance',
        pageToken,
        maxResults: 24,
      });
    }

    // Collect all channel IDs to batch fetch real channel profile pictures
    const channelIds = (ytData.items || []).map((item) => item.snippet?.channelId).filter(Boolean);
    const avatarMap = await youtubeService.getBatchChannelAvatars(channelIds);

    const formatted = (ytData.items || []).map((item) => {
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
        category: category || 'Cinema & Streaming',
      };
    });

    return {
      videos: formatted,
      nextPageToken: ytData.nextPageToken,
      prevPageToken: ytData.prevPageToken,
      pageInfo: ytData.pageInfo,
    };
  },
};

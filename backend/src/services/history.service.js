import { WatchHistory } from '../models/WatchHistory.model.js';
import { UserSettings } from '../models/UserSettings.model.js';
import { youtubeService } from './youtube.service.js';

export const historyService = {
  recordProgress: async (userId, data) => {
    const settings = await UserSettings.findOne({ userId });
    if (settings && !settings.recordWatchHistory) {
      return null;
    }

    let { videoId, title, channelTitle, channelId, thumbnail, duration, lastPositionSec, completed } = data;

    // If title or thumbnail are missing, populate from YouTube API or fallback
    if (!thumbnail || !title || title === 'Cinematic Video') {
      try {
        const details = await youtubeService.getVideoDetails(videoId);
        if (details) {
          title = details.title || title;
          channelTitle = details.channelTitle || channelTitle;
          channelId = details.channelId || channelId;
          thumbnail = details.thumbnail || thumbnail;
          duration = details.duration ? duration : duration;
        }
      } catch (e) {
        if (!thumbnail) {
          thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
        }
      }
    }

    if (!thumbnail) {
      thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    }

    const history = await WatchHistory.findOneAndUpdate(
      { userId, videoId },
      {
        $set: {
          title: title || 'YouTube Video',
          channelTitle: channelTitle || 'Creator',
          channelId: channelId || '',
          thumbnail,
          duration: duration || 0,
          lastPositionSec: Math.floor(lastPositionSec || 0),
          watchedSeconds: Math.floor(lastPositionSec || 0),
          completed: completed || false,
          lastWatchedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return history;
  },

  getHistory: async (userId, { page = 1, limit = 20, search = '' }) => {
    const query = { userId };
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      WatchHistory.find(query).sort({ lastWatchedAt: -1 }).skip(skip).limit(limit),
      WatchHistory.countDocuments(query),
    ]);

    return {
      items: items.map((i) => ({
        id: i._id,
        videoId: i.videoId,
        title: i.title || 'Cinematic Video',
        channelTitle: i.channelTitle || 'Creator',
        channelId: i.channelId || '',
        thumbnail: i.thumbnail || `https://i.ytimg.com/vi/${i.videoId}/hqdefault.jpg`,
        duration: i.duration || 0,
        progressSeconds: i.lastPositionSec || 0,
        completed: i.completed || false,
        watchedAt: i.lastWatchedAt,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  getContinueWatching: async (userId) => {
    const settings = await UserSettings.findOne({ userId });
    if (settings && !settings.showContinueWatching) {
      return [];
    }

    const items = await WatchHistory.find({
      userId,
      completed: false,
      lastPositionSec: { $gt: 10 },
    })
      .sort({ lastWatchedAt: -1 })
      .limit(10);

    return items.map((i) => ({
      id: i._id,
      videoId: i.videoId,
      title: i.title || 'Cinematic Video',
      channelTitle: i.channelTitle || 'Creator',
      thumbnail: i.thumbnail || `https://i.ytimg.com/vi/${i.videoId}/hqdefault.jpg`,
      duration: i.duration || 0,
      progressSeconds: i.lastPositionSec || 0,
    }));
  },

  deleteItem: async (userId, historyId) => {
    return WatchHistory.findOneAndDelete({ _id: historyId, userId });
  },

  clearHistory: async (userId) => {
    return WatchHistory.deleteMany({ userId });
  },
};

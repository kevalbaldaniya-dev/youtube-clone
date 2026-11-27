import { WatchLater } from '../models/WatchLater.model.js';
import { Favorite } from '../models/Favorite.model.js';
import { Playlist } from '../models/Playlist.model.js';
import { Notification } from '../models/Notification.model.js';
import { FollowedChannel } from '../models/FollowedChannel.model.js';
import { SearchHistory } from '../models/SearchHistory.model.js';
import { UserSettings } from '../models/UserSettings.model.js';
import { AppError } from '../utils/AppError.js';

export const libraryService = {
  // Watch Later
  getWatchLater: async (userId) => {
    const items = await WatchLater.find({ userId }).sort({ addedAt: -1 });
    return items.map((i) => ({
      id: i.videoId,
      videoId: i.videoId,
      title: i.title,
      channelTitle: i.channelTitle,
      thumbnail: i.thumbnail,
      duration: i.duration,
    }));
  },

  toggleWatchLater: async (userId, video) => {
    const existing = await WatchLater.findOne({ userId, videoId: video.videoId || video.id });
    if (existing) {
      await WatchLater.findByIdAndDelete(existing._id);
      return { inWatchLater: false };
    }

    await WatchLater.create({
      userId,
      videoId: video.videoId || video.id,
      title: video.title,
      channelTitle: video.channelTitle,
      channelId: video.channelId,
      thumbnail: video.thumbnail,
      duration: video.duration,
    });
    return { inWatchLater: true };
  },

  // Favorites (Application-side only)
  getFavorites: async (userId) => {
    const items = await Favorite.find({ userId }).sort({ addedAt: -1 });
    return items.map((i) => ({
      id: i.videoId,
      videoId: i.videoId,
      title: i.title,
      channelTitle: i.channelTitle,
      thumbnail: i.thumbnail,
      duration: i.duration,
    }));
  },

  toggleFavorite: async (userId, video) => {
    const existing = await Favorite.findOne({ userId, videoId: video.videoId || video.id });
    if (existing) {
      await Favorite.findByIdAndDelete(existing._id);
      return { favorited: false };
    }

    await Favorite.create({
      userId,
      videoId: video.videoId || video.id,
      title: video.title,
      channelTitle: video.channelTitle,
      channelId: video.channelId,
      thumbnail: video.thumbnail,
      duration: video.duration,
    });
    return { favorited: true };
  },

  // Playlists
  getPlaylists: async (userId) => {
    const playlists = await Playlist.find({ userId }).sort({ updatedAt: -1 });
    return playlists.map((p) => ({
      id: p._id,
      title: p.title,
      description: p.description,
      isPrivate: p.isPrivate,
      itemCount: p.items.length,
      updatedAt: p.updatedAt,
      items: p.items,
    }));
  },

  createPlaylist: async (userId, { title, description, isPrivate }) => {
    const playlist = await Playlist.create({
      userId,
      title: title.trim(),
      description: description || '',
      isPrivate: isPrivate ?? true,
      items: [],
    });
    return playlist;
  },

  deletePlaylist: async (userId, playlistId) => {
    const pl = await Playlist.findOneAndDelete({ _id: playlistId, userId });
    if (!pl) throw new AppError('Playlist not found', 404, 'NOT_FOUND');
    return true;
  },

  addToPlaylist: async (userId, playlistId, item) => {
    const playlist = await Playlist.findOne({ _id: playlistId, userId });
    if (!playlist) throw new AppError('Playlist not found', 404, 'NOT_FOUND');

    playlist.items.push({
      videoId: item.videoId,
      title: item.title,
      channelTitle: item.channelTitle,
      channelId: item.channelId,
      thumbnail: item.thumbnail,
      order: playlist.items.length,
    });

    await playlist.save();
    return playlist;
  },

  removeFromPlaylist: async (userId, playlistId, itemId) => {
    const playlist = await Playlist.findOne({ _id: playlistId, userId });
    if (!playlist) throw new AppError('Playlist not found', 404, 'NOT_FOUND');

    playlist.items = playlist.items.filter((i) => i._id.toString() !== itemId && i.videoId !== itemId);
    await playlist.save();
    return playlist;
  },

  // Notifications
  getNotifications: async (userId) => {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(30);
  },

  markNotificationRead: async (userId, id) => {
    return Notification.findOneAndUpdate({ _id: id, userId }, { read: true }, { new: true });
  },

  markAllNotificationsRead: async (userId) => {
    return Notification.updateMany({ userId, read: false }, { read: true });
  },

  // Settings
  getUserSettings: async (userId) => {
    let settings = await UserSettings.findOne({ userId });
    if (!settings) {
      settings = await UserSettings.create({ userId });
    }
    return settings;
  },

  updateUserSettings: async (userId, updates) => {
    return UserSettings.findOneAndUpdate({ userId }, { $set: updates }, { new: true, upsert: true });
  },
};

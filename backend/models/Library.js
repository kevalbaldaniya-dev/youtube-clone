import mongoose from 'mongoose';

// Playback history schema
const historySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    videoId: {
      type: String,
      required: true,
    },
    title: { type: String, default: '' },
    channelTitle: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    progressSeconds: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    watchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Watch Later schema
const watchLaterSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    videoId: { type: String, required: true },
    title: { type: String, default: '' },
    channelTitle: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Favorites schema
const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    videoId: { type: String, required: true },
    title: { type: String, default: '' },
    channelTitle: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Playlists schema
const playlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    isPrivate: { type: Boolean, default: true },
    items: [
      {
        videoId: { type: String, required: true },
        title: { type: String, default: '' },
        thumbnail: { type: String, default: '' },
        channelTitle: { type: String, default: '' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const History = mongoose.model('History', historySchema);
export const WatchLater = mongoose.model('WatchLater', watchLaterSchema);
export const Favorite = mongoose.model('Favorite', favoriteSchema);
export const Playlist = mongoose.model('Playlist', playlistSchema);

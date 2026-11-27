import mongoose from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    autoplayNext: {
      type: Boolean,
      default: true,
    },
    defaultQuality: {
      type: String,
      enum: ['auto', '1080p', '1440p', '4k'],
      default: 'auto',
    },
    recordWatchHistory: {
      type: Boolean,
      default: true,
    },
    recordSearchHistory: {
      type: Boolean,
      default: true,
    },
    showContinueWatching: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const UserSettings = mongoose.model('UserSettings', userSettingsSchema);

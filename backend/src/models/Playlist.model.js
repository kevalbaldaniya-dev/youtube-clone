import mongoose from 'mongoose';

const playlistItemSchema = new mongoose.Schema({
  videoId: { type: String, required: true },
  title: { type: String, required: true },
  channelTitle: { type: String, default: '' },
  channelId: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  duration: { type: Number, default: 0 },
  addedAt: { type: Date, default: Date.now },
  order: { type: Number, default: 0 },
});

const playlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Playlist title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      default: '',
      maxlength: 500,
    },
    isPrivate: {
      type: Boolean,
      default: true,
    },
    items: [playlistItemSchema],
  },
  { timestamps: true }
);

playlistSchema.index({ userId: 1, updatedAt: -1 });

export const Playlist = mongoose.model('Playlist', playlistSchema);

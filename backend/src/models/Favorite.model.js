
import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    videoId: {
      type: String,
      required: true,
    },
    title: { type: String, required: true },
    channelTitle: { type: String, default: '' },
    channelId: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, videoId: 1 }, { unique: true });
favoriteSchema.index({ userId: 1, addedAt: -1 });

export const Favorite = mongoose.model('Favorite', favoriteSchema);

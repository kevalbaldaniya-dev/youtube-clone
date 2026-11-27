import mongoose from 'mongoose';

const watchLaterSchema = new mongoose.Schema(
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

watchLaterSchema.index({ userId: 1, videoId: 1 }, { unique: true });
watchLaterSchema.index({ userId: 1, addedAt: -1 });

export const WatchLater = mongoose.model('WatchLater', watchLaterSchema);

import mongoose from 'mongoose';

const followedChannelSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    channelId: {
      type: String,
      required: true,
    },
    title: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    description: { type: String, default: '' },
    followedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

followedChannelSchema.index({ userId: 1, channelId: 1 }, { unique: true });

export const FollowedChannel = mongoose.model('FollowedChannel', followedChannelSchema);

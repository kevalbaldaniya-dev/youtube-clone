import mongoose from 'mongoose';

const apiQuotaLogSchema = new mongoose.Schema(
  {
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    endpoint: {
      type: String,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
    },
    totalDailyUnits: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const ApiQuotaLog = mongoose.model('ApiQuotaLog', apiQuotaLogSchema);

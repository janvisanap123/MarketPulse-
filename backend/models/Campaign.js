const mongoose = require('mongoose');
const { CAMPAIGN_STATUSES, INTENT_LEVELS } = require('../utils/constants');

const campaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
      maxlength: [120, 'Campaign name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    channel: {
      type: String,
      trim: true,
      maxlength: [60, 'Channel cannot exceed 60 characters'],
      default: 'Email & Executive Outreach',
    },
    status: {
      type: String,
      enum: {
        values: CAMPAIGN_STATUSES,
        message: 'Campaign status must be Draft, Active, or Completed',
      },
      default: 'Draft',
    },
    targetAudience: {
      industry: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      minIntentScore: { type: Number, min: 0, max: 100, default: 0 },
      intentLevel: {
        type: String,
        enum: ['', ...INTENT_LEVELS],
        default: '',
      },
    },
    budget: {
      type: Number,
      min: [0, 'Budget cannot be negative'],
      default: 0,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

campaignSchema.index({ status: 1, createdAt: -1 });
campaignSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);

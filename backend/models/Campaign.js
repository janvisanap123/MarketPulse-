const mongoose = require('mongoose');
const { CAMPAIGN_STATUSES, COMPANY_SIZES } = require('../utils/constants');

const campaignSchema = new mongoose.Schema(
  {
    campaignName: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
      minlength: [2, 'Campaign name must be at least 2 characters long'],
      maxlength: [140, 'Campaign name must not exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
      default: '',
    },
    targetIndustry: {
      type: String,
      trim: true,
      maxlength: [80, 'Target industry must not exceed 80 characters'],
      default: '',
    },
    targetLocation: {
      type: String,
      trim: true,
      maxlength: [120, 'Target location must not exceed 120 characters'],
      default: '',
    },
    targetCompanySizes: {
      type: [String],
      enum: COMPANY_SIZES,
      default: [],
    },
    minimumIntentScore: {
      type: Number,
      min: [0, 'Minimum intent score cannot be negative'],
      max: [100, 'Minimum intent score cannot exceed 100'],
      default: 0,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: {
        values: CAMPAIGN_STATUSES,
        message: 'Status must be Draft, Active, or Completed',
      },
      default: 'Draft',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

campaignSchema.index({ status: 1, isArchived: 1 });
campaignSchema.index({ createdBy: 1 });
campaignSchema.index({ startDate: 1, endDate: 1 });

const Campaign = mongoose.model('Campaign', campaignSchema);

module.exports = Campaign;

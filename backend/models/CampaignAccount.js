const mongoose = require('mongoose');
const { CAMPAIGN_ACCOUNT_STATUSES } = require('../utils/constants');

const campaignAccountSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Campaign is required'],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company is required'],
    },
    engagementStatus: {
      type: String,
      enum: {
        values: CAMPAIGN_ACCOUNT_STATUSES,
        message: 'Engagement status must be targeted, engaged, or converted',
      },
      default: 'targeted',
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    engagedAt: {
      type: Date,
      default: null,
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

campaignAccountSchema.index({ campaign: 1, company: 1 }, { unique: true });
campaignAccountSchema.index({ company: 1, engagementStatus: 1 });

module.exports = mongoose.model('CampaignAccount', campaignAccountSchema);

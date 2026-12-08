const mongoose = require('mongoose');
const { CAMPAIGN_ENGAGEMENT_STATUSES } = require('../utils/constants');

const campaignAccountSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Campaign reference is required'],
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company reference is required'],
    },
    engagementStatus: {
      type: String,
      enum: {
        values: CAMPAIGN_ENGAGEMENT_STATUSES,
        message: 'Invalid engagement status',
      },
      default: 'Targeted',
    },
    enquiriesCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    convertedLeadsCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    addedAt: {
      type: Date,
      default: Date.now,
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

campaignAccountSchema.index({ campaignId: 1, companyId: 1 }, { unique: true });
campaignAccountSchema.index({ companyId: 1 });

const CampaignAccount = mongoose.model('CampaignAccount', campaignAccountSchema);

module.exports = CampaignAccount;

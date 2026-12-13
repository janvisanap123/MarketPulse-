const mongoose = require('mongoose');
const { ACTIVITY_TYPES } = require('../utils/constants');

const activitySchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company is required for activity tracking'],
    },
    sessionId: {
      type: String,
      required: [true, 'Session identifier is required'],
      trim: true,
      maxlength: [120, 'Session identifier cannot exceed 120 characters'],
    },
    eventType: {
      type: String,
      enum: {
        values: ACTIVITY_TYPES,
        message: 'Invalid website activity event type',
      },
      required: [true, 'Event type is required'],
    },
    pageUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'Page URL cannot exceed 300 characters'],
      default: '/demo',
    },
    scoreAwarded: {
      type: Number,
      min: 0,
      required: true,
      default: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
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

activitySchema.index({ company: 1, createdAt: -1 });
activitySchema.index({ company: 1, sessionId: 1, eventType: 1 }, { unique: true });

module.exports = mongoose.model('Activity', activitySchema);

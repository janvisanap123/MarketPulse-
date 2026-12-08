const mongoose = require('mongoose');
const { ALL_ACTIVITY_TYPES } = require('../utils/constants');

const activitySchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    visitorId: {
      type: String,
      trim: true,
      maxlength: [120, 'Visitor ID must not exceed 120 characters'],
      default: '',
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: {
        values: ALL_ACTIVITY_TYPES,
        message: 'Unsupported activity event type',
      },
    },
    visitedPage: {
      type: String,
      required: [true, 'Visited page is required'],
      trim: true,
      maxlength: [200, 'Visited page must not exceed 200 characters'],
    },
    sessionId: {
      type: String,
      required: [true, 'Session identifier is required'],
      trim: true,
      maxlength: [120, 'Session identifier must not exceed 120 characters'],
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    pointsAwarded: {
      type: Number,
      min: 0,
      default: 0,
    },
    dedupKey: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    timestamp: {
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

activitySchema.index({ companyId: 1, timestamp: -1 });
activitySchema.index({ visitorId: 1, timestamp: -1 });
activitySchema.index({ sessionId: 1, eventType: 1 });

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;

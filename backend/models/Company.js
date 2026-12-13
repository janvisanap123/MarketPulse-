const mongoose = require('mongoose');
const {
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_LEVELS,
  MAX_INTENT_SCORE,
} = require('../utils/constants');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    domain: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [120, 'Website domain cannot exceed 120 characters'],
      default: '',
    },
    industry: {
      type: String,
      required: [true, 'Industry segment is required'],
      trim: true,
      maxlength: [80, 'Industry cannot exceed 80 characters'],
    },
    location: {
      type: String,
      required: [true, 'City or region is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    size: {
      type: String,
      enum: {
        values: COMPANY_SIZES,
        message: 'Company size must be one of 1-10, 11-50, 51-200, 201-500, or 500+',
      },
      default: '11-50',
    },
    annualRevenue: {
      type: Number,
      min: [0, 'Annual revenue cannot be negative'],
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: COMPANY_STATUSES,
        message: 'Status must be active, inactive, or archived',
      },
      default: 'active',
    },
    intentScore: {
      type: Number,
      min: 0,
      max: MAX_INTENT_SCORE,
      default: 0,
    },
    intentLevel: {
      type: String,
      enum: INTENT_LEVELS,
      default: 'Low',
    },
    lastActivityAt: {
      type: Date,
      default: null,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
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

companySchema.index({ name: 'text', domain: 'text', industry: 'text', location: 'text' });
companySchema.index({ status: 1, intentScore: -1 });
companySchema.index({ assignedTo: 1, status: 1 });
companySchema.index({ industry: 1, location: 1, size: 1 });

module.exports = mongoose.model('Company', companySchema);

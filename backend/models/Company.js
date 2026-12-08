const mongoose = require('mongoose');
const {
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_CLASSIFICATIONS,
} = require('../utils/constants');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const companySchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters long'],
      maxlength: [140, 'Company name must not exceed 140 characters'],
    },
    website: {
      type: String,
      trim: true,
      maxlength: [250, 'Website URL must not exceed 250 characters'],
      default: '',
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
      maxlength: [80, 'Industry must not exceed 80 characters'],
    },
    companySize: {
      type: String,
      enum: {
        values: COMPANY_SIZES,
        message: 'Company size must be Small, Medium, or Large',
      },
      default: 'Medium',
      required: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location must not exceed 120 characters'],
    },
    country: {
      type: String,
      trim: true,
      maxlength: [80, 'Country must not exceed 80 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [40, 'Phone number must not exceed 40 characters'],
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator(val) {
          if (!val) return true;
          return EMAIL_REGEX.test(val);
        },
        message: 'Please provide a valid company email address',
      },
    },
    employeeCount: {
      type: Number,
      min: [0, 'Employee count cannot be negative'],
      default: 0,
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
        message: 'Status must be Prospect, Customer, or Inactive',
      },
      default: 'Prospect',
    },
    intentScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    intentClassification: {
      type: String,
      enum: Object.values(INTENT_CLASSIFICATIONS),
      default: INTENT_CLASSIFICATIONS.LOW,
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
      required: [true, 'Creator reference is required'],
    },
    isArchived: {
      type: Boolean,
      default: false,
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

companySchema.index({ companyName: 1 });
companySchema.index({ industry: 1, location: 1, companySize: 1, status: 1 });
companySchema.index({ intentScore: -1 });
companySchema.index({ intentClassification: 1 });
companySchema.index({ assignedTo: 1 });
companySchema.index({ isArchived: 1, createdAt: -1 });

const Company = mongoose.model('Company', companySchema);

module.exports = Company;

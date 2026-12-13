const mongoose = require('mongoose');
const { LEAD_STAGES } = require('../utils/constants');

const leadNoteSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Note text is required'],
      trim: true,
      maxlength: [1000, 'Note cannot exceed 1000 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lead title is required'],
      trim: true,
      maxlength: [140, 'Lead title cannot exceed 140 characters'],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company is required for a lead'],
    },
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    stage: {
      type: String,
      enum: {
        values: LEAD_STAGES,
        message: 'Invalid lead stage',
      },
      default: 'New',
    },
    estimatedValue: {
      type: Number,
      min: [0, 'Estimated deal value cannot be negative'],
      default: 0,
    },
    source: {
      type: String,
      trim: true,
      maxlength: [80, 'Source cannot exceed 80 characters'],
      default: 'Website Tracking',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    convertedAt: {
      type: Date,
      default: null,
    },
    notes: [leadNoteSchema],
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

leadSchema.index({ assignedTo: 1, stage: 1 });
leadSchema.index({ company: 1, stage: 1 });
leadSchema.index({ stage: 1, createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);

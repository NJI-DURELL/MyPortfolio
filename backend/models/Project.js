const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    url: {
      type: String,
      required: [true, 'Project URL is required'],
      trim: true,
      validate: {
        validator: (v) => /^https?:\/\/.+/.test(v),
        message: 'URL must begin with http:// or https://',
      },
    },
    previewImageUrl: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: '',
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate project URLs
projectSchema.index({ url: 1 }, { unique: true });

module.exports = mongoose.model('Project', projectSchema);

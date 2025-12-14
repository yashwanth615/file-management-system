const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true // Saved filename on server
  },
  originalName: {
    type: String,
    required: true // Original filename from user
  },
  mimetype: {
    type: String,
    required: true // File type (image/png, application/pdf, etc.)
  },
  size: {
    type: Number,
    required: true // Size in bytes
  },
  path: {
    type: String,
    required: true // Where file is stored on server
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  folder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null // null = root directory
  },
  content: {
    type: String,
    default: null // For text files created in-app
  },
  isEditable: {
    type: Boolean,
    default: false // True for text files you can edit in browser
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  shareLink: {
    token: String,
    expiresAt: Date,
    password: String,
    accessCount: {
      type: Number,
      default: 0
    }
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  version: {
    type: Number,
    default: 1
  },
  versionHistory: [{
    content: String,
    savedAt: Date,
    version: Number
  }]
}, {
  timestamps: true
});

// Indexes for faster queries
fileSchema.index({ owner: 1, folder: 1, isDeleted: 1 });
fileSchema.index({ 'shareLink.token': 1 });

module.exports = mongoose.model('File', fileSchema);

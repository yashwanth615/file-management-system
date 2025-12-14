const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parentFolder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null // null means it's a root folder
  },
  path: {
    type: String,
    default: '/'
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
  type: Date,
  default: null
  }

}, {
  timestamps: true
});

// Index for faster queries
folderSchema.index({ owner: 1, parentFolder: 1 });

module.exports = mongoose.model('Folder', folderSchema);

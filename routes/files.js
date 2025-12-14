const express = require('express');
const router = express.Router();
const {
  uploadFile,
  getFiles,
  getFile,
  downloadFile,
  renameFile,
  deleteFile,
  updateFileContent,
  getFileContent,
  getFileVersions,
  moveFile,
  searchFiles,
  getRecentFiles,
  getTrash,
  restoreFile
} = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes are protected (require authentication)

// Upload file
router.post('/upload', protect, upload.single('file'), uploadFile);
// Get trash
router.get('/trash', protect, getTrash);

// Restore file
router.put('/:id/restore', protect, restoreFile);

// Get recent files (must be before /:id route)
router.get('/recent', protect, getRecentFiles);

// Search files (must be before /:id route)
router.get('/search', protect, searchFiles);

// Get all files
router.get('/', protect, getFiles);

// Get single file details
router.get('/:id', protect, getFile);

// Get file content for editing
router.get('/:id/content', protect, getFileContent);

// Get file version history
router.get('/:id/versions', protect, getFileVersions);

// Download file
router.get('/:id/download', protect, downloadFile);

// Update file content
router.put('/:id/content', protect, updateFileContent);

// Rename file
router.put('/:id/rename', protect, renameFile);

// Move file to different folder
router.put('/:id/move', protect, moveFile);


// Delete file
router.delete('/:id', protect, deleteFile);

module.exports = router;

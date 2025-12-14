const express = require('express');
const router = express.Router();
const {
  createFolder,
  getFolders,
  getFolder,
  renameFolder,
  deleteFolder,
  searchFolders
} = require('../controllers/folderController');
const { protect } = require('../middleware/auth');

// All routes are protected (require authentication)

// Create folder (use /create path to be explicit)
router.post('/create', protect, createFolder);

// Get all folders

// Search folders (must be before /:id route)
router.get('/search', protect, searchFolders);

router.get('/', protect, getFolders);

// Get single folder with contents
router.get('/:id', protect, getFolder);

// Rename folder
router.put('/:id/rename', protect, renameFolder);

// Delete folder
router.delete('/:id', protect, deleteFolder);

module.exports = router;

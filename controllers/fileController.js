const File = require('../models/Files');
const User = require('../models/users');
const Folder = require('../models/Folder');  // ← ADD THIS LINE
const path = require('path');
const fs = require('fs').promises;


// @desc    Upload a file
// @route   POST /api/files/upload
// @access  Private
/*
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { folder } = req.body; // Optional: folder ID

    // List of text-based file types that can be edited
    const textMimeTypes = [
      'text/plain',           // .txt
      'text/html',            // .html
      'text/css',             // .css
      'text/javascript',      // .js
      'application/javascript',
      'application/json',     // .json
      'text/markdown',        // .md
      'text/xml',             // .xml
      'application/xml',
      'text/csv',             // .csv
      'application/x-yaml',   // .yaml, .yml
      'text/x-python',        // .py
      'text/x-java-source',   // .java
      'text/x-c++src'         // .cpp
    ];
    
    // Also check by file extension
    const textExtensions = ['.txt', '.html', '.css', '.js', '.json', '.md', 
                           '.xml', '.csv', '.yaml', '.yml', '.py', '.java', 
                           '.cpp', '.c', '.h', '.sql', '.log', '.env', '.ini'];
    
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    const isEditable = textMimeTypes.includes(req.file.mimetype) || 
                       textExtensions.includes(fileExt);

    // If it's a text file, read its content
    let fileContent = null;
    if (isEditable) {
      try {
        const fs = require('fs').promises;
        fileContent = await fs.readFile(req.file.path, 'utf8');
      } catch (error) {
        console.error('Error reading file content:', error);
        // If can't read as text, mark as not editable
        isEditable = false;
      }
    }

    // Create file document in database
    const file = await File.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      owner: req.user.id,
      folder: folder || null,
      content: fileContent,     // Store content if text file
      isEditable: isEditable    // Mark as editable if text file
    });

    // Update user's storage usage
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { storageUsed: req.file.size }
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file'
    });
  }
};
*/
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { folder } = req.body; // Optional: folder ID

    // If folder specified, verify it exists and user owns it
    if (folder) {
      const targetFolder = await Folder.findOne({
        _id: folder,
        owner: req.user.id,
        isDeleted: false
      });

      if (!targetFolder) {
        // Delete uploaded file since folder invalid
        const fs = require('fs').promises;
        await fs.unlink(req.file.path).catch(err => console.error(err));
        
        return res.status(404).json({
          success: false,
          message: 'Target folder not found'
        });
      }
    }

    // List of text-based file types that can be edited
    const textMimeTypes = [
      'text/plain',           // .txt
      'text/html',            // .html
      'text/css',             // .css
      'text/javascript',      // .js
      'application/javascript',
      'application/json',     // .json
      'text/markdown',        // .md
      'text/xml',             // .xml
      'application/xml',
      'text/csv',             // .csv
      'application/x-yaml',   // .yaml, .yml
      'text/x-python',        // .py
      'text/x-java-source',   // .java
      'text/x-c++src'         // .cpp
    ];
    
    // Also check by file extension
    const textExtensions = ['.txt', '.html', '.css', '.js', '.json', '.md', 
                           '.xml', '.csv', '.yaml', '.yml', '.py', '.java', 
                           '.cpp', '.c', '.h', '.sql', '.log', '.env', '.ini'];
    
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    let isEditable = textMimeTypes.includes(req.file.mimetype) || 
                     textExtensions.includes(fileExt);

    // If it's a text file, read its content
    let fileContent = null;
    if (isEditable) {
      try {
        const fs = require('fs').promises;
        fileContent = await fs.readFile(req.file.path, 'utf8');
      } catch (error) {
        console.error('Error reading file content:', error);
        // If can't read as text, mark as not editable
        isEditable = false;
      }
    }

    // Create file document in database
    const file = await File.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      owner: req.user.id,
      folder: folder || null,
      content: fileContent,     // Store content if text file
      isEditable: isEditable    // Mark as editable if text file
    });

    // Update user's storage usage atomically
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { storageUsed: req.file.size } },
      { new: true }
    );

    if (!updatedUser) {
      console.error('Failed to update user storage');
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      const fs = require('fs').promises;
      await fs.unlink(req.file.path).catch(err => console.error(err));
    }
    
    res.status(500).json({
      success: false,
      message: 'Error uploading file'
    });
  }
};

/*
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { folder } = req.body; // Optional: folder ID

    // Create file document in database
    const file = await File.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      owner: req.user.id,
      folder: folder || null
    });

    // Update user's storage usage
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { storageUsed: req.file.size }
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file'
    });
  }
};
*/

// @desc    Get all files for logged-in user
// @route   GET /api/files
// @access  Private
const getFiles = async (req, res) => {
  try {
    const { folder } = req.query; // Optional: filter by folder

    const query = {
      owner: req.user.id,
      isDeleted: false
    };

    if (folder) {
      query.folder = folder;
    }

    const files = await File.find(query)
      .populate('folder', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching files'
    });
  }
};

// @desc    Get single file details
// @route   GET /api/files/:id
// @access  Private
const getFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.status(200).json({
      success: true,
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching file'
    });
  }
};

// @desc    Download a file
// @route   GET /api/files/:id/download
// @access  Private
const downloadFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Send file for download
    res.download(file.path, file.originalName);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error downloading file'
    });
  }
};

// @desc    Rename a file
// @route   PUT /api/files/:id/rename
// @access  Private
/*
const renameFile = async (req, res) => {
  try {
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({
        success: false,
        message: 'New name is required'
      });
    }

    const file = await File.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: false
      },
      { originalName: newName },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'File renamed successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error renaming file'
    });
  }
};
*/
// @desc    Rename a file
// @route   PUT /api/files/:id/rename
// @access  Private
const renameFile = async (req, res) => {
  try {
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({
        success: false,
        message: 'New name is required'
      });
    }

    // Atomic update with ownership verification
    const file = await File.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: false
      },
      { 
        originalName: newName,
        updatedAt: Date.now()
      },
      { 
        new: true,  // Return updated document
        runValidators: true  // Run schema validation
      }
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found or already modified'
      });
    }

    res.status(200).json({
      success: true,
      message: 'File renamed successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error renaming file'
    });
  }
};


// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
const deleteFile = async (req, res) => {
  try {
    // Atomic soft delete with ownership verification
    const file = await File.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: false
      },
      { 
        isDeleted: true,
        deletedAt: Date.now()
      },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found or already deleted'
      });
    }

    // Update user's storage usage atomically
    await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { storageUsed: -file.size } }
    );

    // Optional: Actually delete the file from disk
    // Uncomment if you want hard delete instead of soft delete
    /*
    const fs = require('fs').promises;
    await fs.unlink(file.path).catch(err => {
      console.error('Error deleting file from disk:', err);
    });
    */

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting file'
    });
  }
};
/*
const deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Soft delete - mark as deleted
    file.isDeleted = true;
    await file.save();

    // Update user's storage usage
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { storageUsed: -file.size }
    });

    // Optional: Delete actual file from disk (uncomment if you want hard delete)
    // await fs.unlink(file.path);

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting file'
    });
  }
};
*/
//work is pending here
// @desc    Update file content
// @route   PUT /api/files/:id/content
// @access  Private
const updateFileContent = async (req, res) => {
  try {
    const { content } = req.body;

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    if (!file.isEditable) {
      return res.status(400).json({
        success: false,
        message: 'This file is not editable (only text files can be edited)'
      });
    }

    // Save current version to history before updating
    if (file.content) {
      file.versionHistory.push({
        content: file.content,
        savedAt: new Date(),
        version: file.version
      });
    }

    // Update content and increment version
    file.content = content;
    file.version += 1;
    file.size = Buffer.byteLength(content, 'utf8');
    await file.save();

    res.status(200).json({
      success: true,
      message: 'File content updated successfully',
      data: {
        id: file._id,
        filename: file.originalName,
        version: file.version,
        updatedAt: file.updatedAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating file content'
    });
  }
};
// @desc    Get file content (for editing)
// @route   GET /api/files/:id/content
// @access  Private
const getFileContent = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    if (!file.isEditable) {
      return res.status(400).json({
        success: false,
        message: 'This file is not editable (only text-based files can be edited)'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: file._id,
        filename: file.originalName,
        content: file.content,
        version: file.version,
        updatedAt: file.updatedAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching file content'
    });
  }
};

// @desc    Get file version history
// @route   GET /api/files/:id/versions
// @access  Private
const getFileVersions = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    }).select('versionHistory originalName version');

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        filename: file.originalName,
        currentVersion: file.version,
        history: file.versionHistory
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching version history'
    });
  }
};
// @desc    Move file to a different folder
// @route   PUT /api/files/:id/move
// @access  Private
/*
const moveFile = async (req, res) => {
  try {
    const { folderId } = req.body; // null means move to root

    // Verify file exists and user owns it
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // If moving to a folder (not root), verify folder exists and user owns it
    if (folderId) {
      const targetFolder = await Folder.findOne({
        _id: folderId,
        owner: req.user.id,
        isDeleted: false
      });

      if (!targetFolder) {
        return res.status(404).json({
          success: false,
          message: 'Target folder not found'
        });
      }
    }

    // Move the file (atomic operation)
    file.folder = folderId || null;
    await file.save();

    res.status(200).json({
      success: true,
      message: 'File moved successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error moving file'
    });
  }
};
*/
// @desc    Move file to a different folder
// @route   PUT /api/files/:id/move
// @access  Private
const moveFile = async (req, res) => {
  try {
    const { folderId } = req.body; // null means move to root

    // If moving to a folder (not root), verify folder exists and user owns it
    if (folderId) {
      const targetFolder = await Folder.findOne({
        _id: folderId,
        owner: req.user.id,
        isDeleted: false
      });

      if (!targetFolder) {
        return res.status(404).json({
          success: false,
          message: 'Target folder not found'
        });
      }
    }

    // Atomic move operation with ownership verification
    const file = await File.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: false
      },
      { 
        folder: folderId || null,
        updatedAt: Date.now()
      },
      { 
        new: true,
        runValidators: true
      }
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'File moved successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error moving file'
    });
  }
};
// @desc    Search files by name
// @route   GET /api/files/search?q=searchterm&folder=folderId
// @access  Private
const searchFiles = async (req, res) => {
  try {
    const { q, folder } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    // Build search query
    const searchQuery = {
      owner: req.user.id,
      isDeleted: false,
      originalName: { $regex: q, $options: 'i' } // Case-insensitive search
    };

    // Optional: filter by folder
    if (folder) {
      searchQuery.folder = folder;
    }

    const files = await File.find(searchQuery)
      .populate('folder', 'name path')
      .sort({ updatedAt: -1 })
      .limit(50); // Limit results

    res.status(200).json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error searching files'
    });
  }
};
// @desc    Get recent files
// @route   GET /api/files/recent
// @access  Private
const getRecentFiles = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20; // Default 20 files

    const files = await File.find({
      owner: req.user.id,
      isDeleted: false
    })
      .populate('folder', 'name path')
      .sort({ updatedAt: -1 }) // Most recent first
      .limit(limit);

    res.status(200).json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent files'
    });
  }
};
// @desc    Get all deleted files (trash)
// @route   GET /api/files/trash
// @access  Private
const getTrash = async (req, res) => {
  try {
    const files = await File.find({
      owner: req.user.id,
      isDeleted: true
    })
      .populate('folder', 'name path')
      .sort({ deletedAt: -1 });

    res.status(200).json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trash'
    });
  }
};
// @desc    Restore a deleted file
// @route   PUT /api/files/:id/restore
// @access  Private
const restoreFile = async (req, res) => {
  try {
    const file = await File.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: true
      },
      { 
        isDeleted: false,
        deletedAt: null
      },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found in trash'
      });
    }

    res.status(200).json({
      success: true,
      message: 'File restored successfully',
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error restoring file'
    });
  }
};





module.exports = {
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
  getRecentFiles
};




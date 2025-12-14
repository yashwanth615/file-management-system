const Folder = require('../models/Folder');
const File = require('../models/Files');

// @desc    Create a new folder
// @route   POST /api/folders
// @access  Private
const createFolder = async (req, res) => {
  try {
    const { name, parentFolder } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Folder name is required'
      });
    }

    // Build path
    let folderPath = '/';
    if (parentFolder) {
      const parent = await Folder.findById(parentFolder);
      if (!parent) {
        return res.status(404).json({
          success: false,
          message: 'Parent folder not found'
        });
      }
      folderPath = parent.path + parent.name + '/';
    }

    // Create folder
    const folder = await Folder.create({
      name,
      owner: req.user.id,
      parentFolder: parentFolder || null,
      path: folderPath
    });

    res.status(201).json({
      success: true,
      message: 'Folder created successfully',
      data: folder
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error creating folder'
    });
  }
};

// @desc    Get all folders for logged-in user
// @route   GET /api/folders
// @access  Private
const getFolders = async (req, res) => {
  try {
    const { parentFolder } = req.query;

    const query = {
      owner: req.user.id,
      isDeleted: false
    };

    if (parentFolder) {
      query.parentFolder = parentFolder;
    }

    const folders = await Folder.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: folders.length,
      data: folders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching folders'
    });
  }
};

// @desc    Get single folder with its contents
// @route   GET /api/folders/:id
// @access  Private
const getFolder = async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Get files in this folder
    const files = await File.find({
      folder: folder._id,
      owner: req.user.id,
      isDeleted: false
    });

    // Get subfolders
    const subfolders = await Folder.find({
      parentFolder: folder._id,
      owner: req.user.id,
      isDeleted: false
    });

    res.status(200).json({
      success: true,
      data: {
        folder,
        files,
        subfolders
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching folder'
    });
  }
};

// @desc    Rename a folder
// @route   PUT /api/folders/:id/rename
// @access  Private
const renameFolder = async (req, res) => {
  try {
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({
        success: false,
        message: 'New name is required'
      });
    }

    const folder = await Folder.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        isDeleted: false
      },
      { name: newName },
      { new: true }
    );

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Folder renamed successfully',
      data: folder
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error renaming folder'
    });
  }
};

// @desc    Delete a folder
// @route   DELETE /api/folders/:id
// @access  Private
// @desc    Delete a folder
// @route   DELETE /api/folders/:id
// @access  Private
const deleteFolder = async (req, res) => {
  try {
    // Atomic soft delete with ownership verification
    const folder = await Folder.findOneAndUpdate(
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

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found or already deleted'
      });
    }

    // Atomically mark all files in this folder as deleted
    const deletedFiles = await File.updateMany(
      { 
        folder: folder._id, 
        owner: req.user.id,
        isDeleted: false
      },
      { 
        isDeleted: true,
        deletedAt: Date.now()
      }
    );

    // Recursively delete all subfolders
    const subfolders = await Folder.find({
      parentFolder: folder._id,
      owner: req.user.id,
      isDeleted: false
    });

    // Mark subfolders as deleted
    await Folder.updateMany(
      {
        parentFolder: folder._id,
        owner: req.user.id,
        isDeleted: false
      },
      {
        isDeleted: true,
        deletedAt: Date.now()
      }
    );

    res.status(200).json({
      success: true,
      message: 'Folder deleted successfully',
      data: {
        deletedFiles: deletedFiles.modifiedCount,
        deletedSubfolders: subfolders.length
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting folder'
    });
  }
};

/*
const deleteFolder = async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found'
      });
    }

    // Soft delete the folder
    folder.isDeleted = true;
    await folder.save();

    // Also mark all files in this folder as deleted
    await File.updateMany(
      { folder: folder._id, owner: req.user.id },
      { isDeleted: true }
    );

    res.status(200).json({
      success: true,
      message: 'Folder deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting folder'
    });
  }
};
*/
// @desc    Search folders by name
// @route   GET /api/folders/search?q=searchterm
// @access  Private
const searchFolders = async (req, res) => {
  try {
    const { q } = req.query;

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
      name: { $regex: q, $options: 'i' } // Case-insensitive search
    };

    const folders = await Folder.find(searchQuery)
      .populate('parentFolder', 'name path')
      .sort({ updatedAt: -1 })
      .limit(50); // Limit results

    res.status(200).json({
      success: true,
      count: folders.length,
      data: folders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error searching folders'
    });
  }
};
module.exports = {
  createFolder,
  getFolders,
  getFolder,
  renameFolder,
  deleteFolder,
  searchFolders
};

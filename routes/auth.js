const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authcontroller.js');
const { protect } = require('../middleware/auth');

// Public routes (anyone can access)
router.post('/register', register);
router.post('/login', login);

// Private route (must be logged in)
router.get('/me', protect, getMe);

module.exports = router;

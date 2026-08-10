const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/auth');
const { profileUpdateValidation } = require('../middleware/validation'); // optional validation for updates

// GET /api/users/profile - get current user profile
router.get('/profile', authMiddleware, userController.getProfile);

// PUT /api/users/profile - update profile
router.put('/profile', authMiddleware, profileUpdateValidation, userController.updateProfile);

module.exports = router;

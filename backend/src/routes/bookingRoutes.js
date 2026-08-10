const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/auth');

// GET /api/bookings/me - Get all rides booked by the current user
router.get('/me', authMiddleware, bookingController.getMyBookedRides);

module.exports = router;
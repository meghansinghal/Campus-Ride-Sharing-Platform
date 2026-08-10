const express = require('express');
const router = express.Router();
const rideController = require('../controllers/rideController');
const { authMiddleware } = require('../middleware/auth'); // Import your auth

// ===========================================================
// Public Routes (Anyone can see)
// ===========================================================

// GET /api/rides - Get all active, future rides
router.get('/', rideController.getAllRides);

// GET /api/rides/:id - Get a single ride by its ID
router.get('/:id', rideController.getRideById);


// ===========================================================
// Protected Routes (Must be logged in)
// ===========================================================

// POST /api/rides - Create a new ride
// PROTECTED: You must be logged in to post a ride.
router.post('/', authMiddleware, rideController.createRide);

// GET /api/rides/driver/me - Get rides for the logged-in driver
// PROTECTED: You must be logged in to see your own rides.
router.get('/driver/me', authMiddleware, rideController.getDriverRides);

// POST /api/rides/:id/book - Book a ride
// PROTECTED: You must be logged in to book.
router.post('/:id/book', authMiddleware, rideController.bookRide);

// PATCH /api/rides/:id/cancel - Cancel a ride
// PROTECTED: You must be logged in to cancel.
router.patch('/:id/cancel', authMiddleware, rideController.cancelRide);

module.exports = router;
// backend/src/controllers/rideController.js
const Ride = require("../models/Ride");
const User = require("../models/User");
const Booking = require("../models/Booking");
const { Op } = require("sequelize"); // For "greater than", "less than"
const sequelize = require("../config/database");

const rideController = {
  // ===========================================================
  // POST /api/rides - Create a new ride
  // ===========================================================
  createRide: async (req, res) => {
    try {
      // Get driver_id from the authenticated user (from authMiddleware)
      const driver_id = req.user.userId;

      // Get fields from body (now match SQL)
      const {
        start_location,
        end_location,
        departure_time,
        vehicle_type,
        available_seats,
        notes,
      } = req.body;

      // Validate required fields
      const required = [ "start_location", "end_location", "departure_time", "vehicle_type", "available_seats" ];
      const missing = required.filter((field) => !req.body[field]);
      if (missing.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missing.join(", ")}`,
        });
      }
      
      const ride = await Ride.create({
        driver_id, // From the token
        start_location,
        end_location,
        departure_time: new Date(departure_time),
        vehicle_type,
        available_seats: parseInt(available_seats),
        notes: notes || "",
        ride_status: "SCHEDULED", // Use correct new status
      });

      res.status(201).json({
        success: true,
        message: "Ride created successfully!",
        ride,
      });
    } catch (error) {
      console.error("Create ride error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create ride",
        error: error.message,
      });
    }
  },

  // ===========================================================
  // GET /api/rides - Get all active FUTURE rides
  // ===========================================================
  getAllRides: async (req, res) => {
    try {
      const rides = await Ride.findAll({
        where: { 
          ride_status: "SCHEDULED",
          departure_time: {
            [Op.gt]: new Date() // [Op.gt] means "greater than now"
          }
        },
        order: [["departure_time", "ASC"]],
        // This JOIN gets the driver's info
        include: {
          model: User,
          as: 'driver',
          attributes: ['id', 'full_name', 'phone_number'] // Only get these fields
        }
      });

      res.json({
        success: true,
        rides: rides,
        count: rides.length,
      });
    } catch (error) {
      console.error("Get rides error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch rides",
        error: error.message,
      });
    }
  },

  // ===========================================================
  // GET /api/rides/:id - Get single ride by ID
  // ===========================================================
  getRideById: async (req, res) => {
    try {
      const ride = await Ride.findByPk(req.params.id, {
        // Also include the driver's info here
        include: {
          model: User,
          as: 'driver',
          attributes: ['id', 'full_name', 'phone_number']
        }
      });

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: "Ride not found",
        });
      }

      res.json({
        success: true,
        ride,
      });
    } catch (error) {
      console.error("Get ride by ID error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch ride",
        error: error.message,
      });
    }
  },

  // ===========================================================
  // GET /api/rides/driver/me - Get rides for the LOGGED-IN driver
  // ===========================================================
  getDriverRides: async (req, res) => {
    try {
      const driver_id = req.user.userId; // Get ID from token, not params

      const rides = await Ride.findAll({
        where: { driver_id: driver_id },
        order: [["departure_time", "DESC"]], // Show newest first
      });

      res.json({
        success: true,
        rides,
        count: rides.length,
      });
    } catch (error) {
      console.error("Get driver rides error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch driver rides",
        error: error.message,
      });
    }
  },

  // ===========================================================
  // PATCH /api/rides/:id/cancel - Cancel a ride
  // ===========================================================
  cancelRide: async (req, res) => {
    try {
      const ride = await Ride.findByPk(req.params.id);
      const userId = req.user.userId; // Get logged-in user

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: "Ride not found",
        });
      }

      // SECURITY CHECK: Only the driver who posted it can cancel it
      if (ride.driver_id !== userId) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to cancel this ride.",
        });
      }

      ride.ride_status = "CANCELLED";
      await ride.save();

      // We should also cancel all bookings for this ride
      await Booking.update(
        { booking_status: 'CANCELLED' },
        { where: { ride_id: ride.id } }
      );

      res.json({
        success: true,
        message: "Ride cancelled successfully!",
        ride,
      });
    } catch (error) {
      console.error("Cancel ride error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to cancel ride",
        error: error.message,
      });
    }
  },
  
  // ===========================================================
  // POST /api/rides/:id/book - Book a ride (Using Bookings table)
  // ===========================================================
  bookRide: async (req, res) => {
    const ride_id = req.params.id;
    const passenger_id = req.user.userId;
    const seatsToBook = req.body.seats_booked || 1;

    // A transaction ensures that we don't overbook the ride
    // If anything fails, the whole operation is rolled back.
    const t = await sequelize.transaction();

    try {
      // Find the ride and lock the row for this transaction
      const ride = await Ride.findByPk(ride_id, { 
        transaction: t, 
        lock: t.LOCK.UPDATE 
      });

      if (!ride) {
        await t.rollback();
        return res.status(404).json({ message: "Ride not found" });
      }

      if (ride.ride_status !== "SCHEDULED") {
        await t.rollback();
        return res.status(400).json({ message: "This ride is no longer available" });
      }
      
      if (ride.driver_id === passenger_id) {
        await t.rollback();
        return res.status(400).json({ message: "You cannot book your own ride" });
      }

      if (ride.available_seats < seatsToBook) {
        await t.rollback();
        return res.status(400).json({ message: "Not enough seats available" });
      }

      // Check if user already booked this ride
      const existingBooking = await Booking.findOne({
        where: { ride_id, passenger_id }
      });

      if (existingBooking) {
        await t.rollback();
        return res.status(400).json({ message: "You have already booked this ride" });
      }

      // 1. Create the booking
      const newBooking = await Booking.create({
        ride_id,
        passenger_id,
        seats_booked: seatsToBook,
        booking_status: 'CONFIRMED' // Auto-confirm for this example
      }, { transaction: t });

      // 2. Update the ride's available seats
      ride.available_seats -= seatsToBook;
      await ride.save({ transaction: t });

      // 3. If everything is good, commit the transaction
      await t.commit();

      res.status(201).json({
        success: true,
        message: "Ride booked successfully!",
        booking: newBooking,
      });

    } catch (error) {
      // 3. If anything failed, roll back
      await t.rollback();
      console.error("Book ride error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to book ride",
        error: error.message,
      });
    }
  },
};

module.exports = rideController;
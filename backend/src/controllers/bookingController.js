const Ride = require("../models/Ride");
const User = require("../models/User");
const Booking = require("../models/Booking");
const { Op } = require("sequelize");

const bookingController = {
  // ===========================================================
  // GET /api/bookings/me - Get rides for the logged-in passenger
  // ===========================================================
  getMyBookedRides: async (req, res) => {
    try {
      const passenger_id = req.user.userId; // Get ID from token

      const bookings = await Booking.findAll({
        where: { passenger_id: passenger_id },
        order: [["created_at", "DESC"]],
        
        // Include the ride and driver data
        include: {
          model: Ride,
          include: {
            model: User,
            as: 'driver',
            attributes: ['id', 'full_name', 'phone_number']
          }
        },
        // Only select essential booking fields (even though we reverted OTP, we keep the clean fields)
        attributes: ['id', 'ride_id', 'passenger_id', 'seats_booked', 'booking_status', 'created_at'], 
      });
      
      res.json({
        success: true,
        bookings: bookings, 
        count: bookings.length,
      });
    } catch (error) {
      console.error("Get booked rides error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch booked rides",
        error: error.message,
      });
    }
  },

  // NOTE: The verifyPickup function is excluded here to remain consistent with your current
  // reverted branch (where we removed the OTP logic and database column).
};

module.exports = bookingController;
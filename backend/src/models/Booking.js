// src/models/Booking.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const User = require("./User");
const Ride = require("./Ride");

const Booking = sequelize.define(
  "Booking",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ride_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Ride,
        key: 'id'
      }
    },
    passenger_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id'
      }
    },
    seats_booked: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
    },
    booking_status: {
      type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
  },
  {
    tableName: "bookings",
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// Define relationships
User.hasMany(Booking, { foreignKey: 'passenger_id' });
Booking.belongsTo(User, { as: 'passenger', foreignKey: 'passenger_id' });

Ride.hasMany(Booking, { foreignKey: 'ride_id' });
Booking.belongsTo(Ride, { foreignKey: 'ride_id' });

module.exports = Booking;
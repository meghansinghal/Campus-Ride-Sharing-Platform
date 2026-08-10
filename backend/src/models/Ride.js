// src/models/Ride.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database"); // Path is now ../
const User = require("./User"); // Import User for the relationship

const Ride = sequelize.define(
  "Ride",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    // This is the 'driver_id' column, which links to the User model
    driver_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id'
      }
    },
    // Renamed 'from' to 'start_location' to match SQL
    start_location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // Renamed 'to' to 'end_location' to match SQL
    end_location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    departure_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    vehicle_type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    available_seats: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    // Updated ENUM to match SQL
    ride_status: {
      type: DataTypes.ENUM("SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"),
      defaultValue: "SCHEDULED",
    },
  },
  {
    tableName: "rides",
    timestamps: true,
    createdAt: 'created_at', // Map to our column name
    updatedAt: 'updated_at', // Map to our column name
  }
);

// Define the relationship: A Ride "Belongs To" one User (the driver)
Ride.belongsTo(User, { as: 'driver', foreignKey: 'driver_id' });
User.hasMany(Ride, { as: 'driven_rides', foreignKey: 'driver_id' });

module.exports = Ride;
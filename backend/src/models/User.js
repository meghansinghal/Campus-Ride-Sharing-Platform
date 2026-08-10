// src/models/User.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database"); // Correct path to your new DB file
const bcrypt = require('bcryptjs');

const User = sequelize.define(
  "User",
  {
    // These fields MUST match your 'users' table in MySQL
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    university_email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    full_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone_number: {
      type: DataTypes.STRING,
    },
    university_id: {
      type: DataTypes.STRING,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // 'created_at' and 'updated_at' are handled by Sequelize
  },
  {
    tableName: "users",
    timestamps: true, // This enables created_at and updated_at
    createdAt: 'created_at', // Map to your existing column name
    updatedAt: 'updated_at', // Map to your existing column name

    // This "hook" automatically hashes the password BEFORE a new user is created
    // This replaces the logic you had in your old 'create' method
    hooks: {
      beforeCreate: async (user) => {
        if (user.password_hash) {
          const saltRounds = 12;
          // Note: We are hashing the 'password_hash' field.
          // In your controller, you will pass the plain password to this field.
          user.password_hash = await bcrypt.hash(user.password_hash, saltRounds);
        }
      },
    },
  }
);

// This attaches your password comparison method directly to the User model
// Your authController can still use this!
User.verifyPassword = async (plainPassword, hashedPassword) => {
  try {
    const isValid = await bcrypt.compare(plainPassword, hashedPassword);
    return isValid;
  } catch (error) {
    console.error('❌ Password verification error:', error);
    return false;
  }
};

module.exports = User;
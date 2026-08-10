// src/config/database.js
//const mysql = require('mysql2');
//require('dotenv').config();

// ✅ Skip database connection during tests
//if (process.env.NODE_ENV === 'test') {
  //console.log('🧪 Test mode: skipping MySQL connection');

  // Provide a mock DB object so code doesn't break
  //module.exports = {
    //query: () => Promise.resolve([]),
  //};

  // ❗ DO NOT use "return" here
//} else {
  //const pool = mysql.createPool({
    //host: process.env.DB_HOST || 'localhost',
    //user: process.env.DB_USER || 'root',
    //password: process.env.DB_PASSWORD,
    //database: process.env.DB_NAME || 'campus_ride_share',
    //port: process.env.DB_PORT || 3306,
    //charset: 'utf8mb4',
    //waitForConnections: true,
    //connectionLimit: 10,
    //queueLimit: 0
  //});

  // Test connection
  //pool.getConnection((err, connection) => {
    //if (err) {
      //console.error('❌ Database connection failed:', err.message);
    //} else {
      //console.log('✅ Database connected successfully!');
      //connection.release();
    //}
  //});

  //module.exports = pool.promise();
//}

// backend/src/config/database.js

const { Sequelize } = require("sequelize");
require('dotenv').config();

let sequelize;

if (process.env.NODE_ENV === "test") {
  console.log("🧪 Using in-memory SQLite for tests...");
  sequelize = new Sequelize("sqlite::memory:", { logging: false });
} else {
  // Use your .env variables
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, // Standardized to your variable
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      dialect: "mysql",
      logging: false // Set to 'true' if you want to see all SQL queries
    }
  );
}

// Test connection
(async () => {
  if (process.env.NODE_ENV !== 'test') {
    try {
      await sequelize.authenticate();
      console.log('✅ Database connected successfully!');
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
    }
  }
})();

module.exports = sequelize;
// server.js - Connects to DB, then starts the server
require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/config/database'); // Use your src/ path
const PORT = process.env.PORT || 3001;

(async () => {
  try {
    // 1. Connect to the database
    // We do this here, not in app.js
    await sequelize.authenticate();
    console.log('✅ Database connected successfully!');

    // 2. Start the server
    app.listen(PORT, () => {
      // Use your nice logging
      console.log(`\n🎉 Server running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV}`);
      console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
      console.log(`📊 Database: ${process.env.DB_NAME} on ${process.env.DB_HOST}\n`);
    });

  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1); // Exit if the DB connection fails
  }
})();
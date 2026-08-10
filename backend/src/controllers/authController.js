const User = require('../models/User'); // This is now the Sequelize model
const jwt = require('jsonwebtoken');

const authController = {
  async register(req, res) {
    try {
      console.log('📝 Registration attempt:', req.body);
      
      const { university_email, password, full_name, phone_number, university_id } = req.body;

      // CHANGED: 'User.findByEmail' is now 'User.findOne'
      const existingUser = await User.findOne({ 
        where: { university_email: university_email } 
      });

      if (existingUser) {
        return res.status(400).json({ 
          error: 'User already exists with this email' 
        });
      }

      // CHANGED: 'User.create' now uses Sequelize.
      // We pass the plain password to 'password_hash'
      // The 'beforeCreate' hook in User.js will hash it.
      const newUser = await User.create({
        university_email,
        password_hash: password, // Pass plain password here
        full_name,
        phone_number,
        university_id
      });

      console.log('✅ User registered successfully with ID:', newUser.id);

      // Generate JWT token
      const token = jwt.sign(
        { userId: newUser.id, email: newUser.university_email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      // We already have the user data from 'newUser'
      // No need for 'User.findById'
      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: newUser.id,
          university_email: newUser.university_email,
          full_name: newUser.full_name,
          phone_number: newUser.phone_number,
          university_id: newUser.university_id,
          created_at: newUser.created_at
        }
      });

    } catch (error) {
      console.error('❌ Registration error:', error);
      res.status(500).json({ 
        error: 'Internal server error during registration',
        details: error.message
      });
    }
  },

  async login(req, res) {
    try {
      const { university_email, password } = req.body;
      
      // CHANGED: 'User.findByEmail' is now 'User.findOne'
      const user = await User.findOne({ 
        where: { university_email: university_email } 
      });

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // 'User.verifyPassword' is the static method we attached to the model
      const isValidPassword = await User.verifyPassword(password, user.password_hash);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.university_email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          university_email: user.university_email,
          full_name: user.full_name,
          phone_number: user.phone_number,
          university_id: user.university_id
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error during login' });
    }
  }
};

module.exports = authController;
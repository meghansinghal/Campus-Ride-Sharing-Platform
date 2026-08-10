const User = require('../models/User'); // This is now the Sequelize model

const userController = {
  async getProfile(req, res) {
    try {
      const userId = req.user.userId; // From auth middleware
      
      // CHANGED: 'User.findById' is now 'User.findByPk' (Find by Primary Key)
      // We also select which attributes (columns) to return
      const user = await User.findByPk(userId, {
        attributes: [
          'id', 
          'university_email', 
          'full_name', 
          'phone_number', 
          'university_id', 
          'created_at', 
          'updated_at'
        ]
      });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // The user object is already in the correct format
      res.json({ user });

    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const { full_name, phone_number, university_id } = req.body;

      // Check if at least one field is provided
      if (!full_name && !phone_number && !university_id) {
        return res.status(400).json({ 
          error: 'At least one field must be provided for update' 
        });
      }

      // CHANGED: 'User.update' now uses Sequelize syntax
      const [affectedRows] = await User.update(
        {
          full_name,
          phone_number,
          university_id
          // 'updated_at' is handled automatically by Sequelize
        },
        {
          where: { id: userId }
        }
      );

      if (affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Get updated user
      // CHANGED: 'User.findById' is now 'User.findByPk'
      const updatedUser = await User.findByPk(userId, {
         attributes: [
          'id', 
          'university_email', 
          'full_name', 
          'phone_number', 
          'university_id', 
          'updated_at'
        ]
      });

      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = userController;
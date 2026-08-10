/**
 * UNIT TESTS FOR RIDE MODEL
 * Checks if the model schema is defined correctly.
 */

// We need a mock object that simulates a Sequelize Model's capability
const mockModel = (modelName, attributes, options) => {
    // Return an object that has the model properties AND the association methods
    const Model = { 
        modelName, 
        rawAttributes: attributes, 
        options,
        // ✅ FIX: Mock the relationship methods to prevent crashes
        belongsTo: jest.fn(), 
        hasMany: jest.fn(),
    };
    return Model;
};

// Mock the internal database config to return our custom mock Model creator
jest.mock('../../src/config/database', () => ({
    // FIX: Ensure define returns the mock model function
    define: jest.fn((modelName, attributes, options) => mockModel(modelName, attributes, options))
}));

// Mock the User model and its relationships to prevent circular dependencies
jest.mock('../../src/models/User', () => ({ associate: jest.fn(), hasMany: jest.fn() }));

// Import data types from Sequelize for definition checking
const { DataTypes } = require('sequelize');

// Load the model definition 
const Ride = require("../../src/models/Ride");

describe("Ride Model Unit Tests", () => {
  it("should define the correct model name", () => {
    expect(Ride.modelName).toBe("Ride");
  });

  // Test the attributes to ensure they match the clean SQL schema
  it("should have all required attributes and match schema names", () => {
    const attributes = Ride.rawAttributes;

    // Check primary key and foreign key
    expect(attributes.id).toBeDefined();
    expect(attributes.driver_id).toBeDefined(); 

    // Check relationship was called to confirm logic ran
    expect(Ride.belongsTo).toHaveBeenCalledTimes(1); 
    expect(Ride.belongsTo).toHaveBeenCalledWith(
        require('../../src/models/User'),
        expect.objectContaining({ as: 'driver', foreignKey: 'driver_id' })
    );
  });
});

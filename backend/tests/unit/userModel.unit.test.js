// tests/unit/userModel.unit.test.js

// Mock Sequelize instance INSIDE jest.mock so Jest does NOT complain
// Mock Sequelize instance so db.define() returns a fake model object
jest.mock("../../src/config/database", () => {
  return {
    define: jest.fn((modelName, attributes) => {
      // Fake model behaving like a Sequelize model
      const FakeModel = {
        name: modelName,
        tableName: modelName.toLowerCase() + "s",
        rawAttributes: attributes,
        hasMany: jest.fn(),

        // IMPORTANT — allow attaching static functions like associate()
        associate: jest.fn(),
      };

      return FakeModel;
    }),
    Sequelize: require("sequelize"),
  };
});


// Import the model AFTER mocking DB
const User = require("../../src/models/User");

describe("User Model Unit Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should define the User model correctly", () => {
    expect(User.tableName).toBe("users");
    expect(User.rawAttributes.university_email).toBeDefined();
    expect(User.rawAttributes.full_name).toBeDefined();
    expect(User.rawAttributes.university_id).toBeDefined();
  });

//   test("should call associations (cover branch)", () => {
//     const Ride = {};
//     const Booking = {};

//     // Mock hasMany
//     User.hasMany = jest.fn();

//     // Trigger associations
//     User.associate({ Ride, Booking });

//     expect(User.hasMany).toHaveBeenCalledTimes(2);
//     expect(User.hasMany).toHaveBeenCalledWith(Ride, expect.any(Object));
//     expect(User.hasMany).toHaveBeenCalledWith(Booking, expect.any(Object));
//   });
});

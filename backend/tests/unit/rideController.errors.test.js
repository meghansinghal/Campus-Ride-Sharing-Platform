// tests/unit/rideController.errors.test.js

// ---------------------------------------------
// SAFE FACTORY MOCKS (no TDZ / no early access)
// ---------------------------------------------
const mockRide = {
  create: jest.fn(),
  findByPk: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  save: jest.fn()
};

const mockUser = {
  findOne: jest.fn()
};

const mockBooking = {
  update: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn()
};

const mockSequelize = {
  transaction: jest.fn(() => ({
    commit: jest.fn(),
    rollback: jest.fn(),
    LOCK: { UPDATE: "UPDATE" }
  }))
};

// Register mocks BEFORE requiring controller
jest.mock("../../src/models/Ride", () => mockRide);
jest.mock("../../src/models/User", () => mockUser);
jest.mock("../../src/models/Booking", () => mockBooking);
jest.mock("../../src/config/database", () => mockSequelize);

const rideController = require("../../src/controllers/rideController");

// ---------------------------------------------
// Helper Response Mock
// ---------------------------------------------
const mockRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe("Ride Controller - ERROR PATHS", () => {
  let req, res;

  beforeEach(() => {
    req = {
      user: { userId: 10 },
      body: {},
      params: { id: 1 }
    };

    res = mockRes();

    jest.clearAllMocks();
  });

  // ====================================================
  // createRide — ERROR BRANCH
  // ====================================================
  test("createRide returns 500 on exception", async () => {
    mockRide.create.mockRejectedValue(new Error("db error"));

    req.body = {
      start_location: "A",
      end_location: "B",
      departure_time: "2025-01-01T10:00:00Z",
      vehicle_type: "Sedan",
      available_seats: 3
    };

    await rideController.createRide(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  // ====================================================
  // getRideById — ERROR BRANCH
  // ====================================================
  test("getRideById returns 500 on exception", async () => {
    mockRide.findByPk.mockRejectedValue(new Error("fail"));

    await rideController.getRideById(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  // ====================================================
  // getDriverRides — ERROR BRANCH
  // ====================================================
  test("getDriverRides returns 500 on exception", async () => {
    mockRide.findAll.mockRejectedValue(new Error("crash"));

    await rideController.getDriverRides(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  // ====================================================
  // cancelRide — ERROR BRANCH
  // ====================================================
  test("cancelRide returns 500 on exception", async () => {
    mockRide.findByPk.mockRejectedValue(new Error("explode"));

    await rideController.cancelRide(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  // ====================================================
  // NEW BRANCH COVERAGE: cancelRide → 403 unauthorized
  // ====================================================
  test("cancelRide returns 403 if user is NOT the driver", async () => {
    mockRide.findByPk.mockResolvedValue({
      id: 1,
      driver_id: 999,                  // NOT the same as req.user.userId
      save: jest.fn()
    });

    await rideController.cancelRide(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: "You are not authorized to cancel this ride.",
      })
    );
  });
});

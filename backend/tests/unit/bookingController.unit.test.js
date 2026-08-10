// tests/unit/bookingController.unit.test.js

const mockBooking = { findAll: jest.fn() };
const mockRide = { findByPk: jest.fn() };
const mockUser = { findByPk: jest.fn() };

jest.mock("../../src/models/Booking", () => mockBooking);
jest.mock("../../src/models/Ride", () => mockRide);
jest.mock("../../src/models/User", () => mockUser);

const bookingController = require("../../src/controllers/bookingController");

describe("Booking Controller - getMyBookedRides", () => {
  let req, res;

  beforeEach(() => {
    req = { user: { userId: 50 } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    jest.clearAllMocks();
  });

  test("returns 500 on DB failure", async () => {
    mockBooking.findAll.mockRejectedValue(new Error("crash"));

    await bookingController.getMyBookedRides(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("returns booked rides successfully", async () => {
    mockBooking.findAll.mockResolvedValue([{ id: 1 }]);

    await bookingController.getMyBookedRides(req, res);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true })
    );
  });
});

/**
 * UNIT TESTS FOR RIDE CONTROLLER
 * These tests DO NOT touch the real DB.
 */

// -----------------------------------------------------
// 1. SAFE FACTORY MOCKS (fixes "Cannot access before init")
// -----------------------------------------------------
jest.mock("../../src/models/Ride", () => ({
    create: jest.fn(),
    findByPk: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    save: jest.fn()
}));

jest.mock("../../src/models/User", () => ({
    findOne: jest.fn()
}));

jest.mock("../../src/models/Booking", () => ({
    update: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn()
}));

// Mock database transaction safely
jest.mock("../../src/config/database", () => ({
    transaction: jest.fn(() => ({
        commit: jest.fn(),
        rollback: jest.fn(),
        LOCK: { UPDATE: "UPDATE" }
    }))
}));

jest.mock("sequelize", () => ({
    Op: { gt: Symbol("gt") }
}));

// -----------------------------------------------------
// 2. IMPORT mocks AFTER jest.mock()
// -----------------------------------------------------
const Ride = require("../../src/models/Ride");
const User = require("../../src/models/User");
const Booking = require("../../src/models/Booking");
const sequelize = require("../../src/config/database");
const rideController = require("../../src/controllers/rideController");

// Helper response mock
const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe("Ride Controller Unit Tests (Safe Version)", () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    // -----------------------------------------------------
    // TEST createRide
    // -----------------------------------------------------
    describe("createRide", () => {
        const baseRideData = {
            start_location: "Campus Gate",
            end_location: "City Mall",
            departure_time: "2025-12-01T10:00:00Z",
            vehicle_type: "Sedan",
            available_seats: 4,
            notes: "Some notes"
        };

        it("returns 400 if missing required fields", async () => {
            const req = {
                user: { userId: 1 },
                body: { start_location: "Campus Gate" }
            };
            const res = mockResponse();

            await rideController.createRide(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false })
            );
        });

        it("creates a ride correctly", async () => {
            const req = {
                user: { userId: 10 },
                body: baseRideData
            };
            const res = mockResponse();

            Ride.create.mockResolvedValue({
                id: 50,
                driver_id: 10,
                ...baseRideData
            });

            await rideController.createRide(req, res);

            expect(Ride.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    driver_id: 10,
                    start_location: "Campus Gate",
                    end_location: "City Mall"
                })
            );

            expect(res.status).toHaveBeenCalledWith(201);
        });
    });
});

const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// --- MOCK bcrypt + JWT ---
jest.mock("bcryptjs", () => ({
    hash: jest.fn().mockResolvedValue("hashed_test_password"),
    compare: jest.fn().mockResolvedValue(true)
}));

jest.mock("jsonwebtoken", () => ({
    sign: jest.fn().mockReturnValue("mock_jwt_token")
}));

// --- Test User IDs ---
const TEST_DRIVER_ID = 999;
const TEST_PASSENGER_ID = 1000;

// --- AUTH MIDDLEWARE MOCK ---
// Selects driver/passenger based on the token
jest.mock("../../src/middleware/auth", () => ({
    authMiddleware: (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: "Missing token" });
        }

        const token = authHeader.split(" ")[1];

        if (token === "driver_token") {
            req.user = { userId: TEST_DRIVER_ID };
        } else if (token === "passenger_token") {
            req.user = { userId: TEST_PASSENGER_ID };
        } else {
            return res.status(401).json({ error: "Invalid token" });
        }

        next();
    }
}));

// --- USE REAL DB INSTANCE ---
const sequelize = require("../../src/config/database");

const User = require("../../src/models/User");
const Ride = require("../../src/models/Ride");
const Booking = require("../../src/models/Booking");

const app = require("../../src/app");

describe("Ride Integration Tests", () => {
    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // Create test driver
        await User.create({
            id: TEST_DRIVER_ID,
            university_email: "driver@student.university.edu",
            password_hash: "hash",
            full_name: "Test Driver",
            phone_number: "1111111111",
            university_id: "DRIVER123"
        });

        // Create test passenger
        await User.create({
            id: TEST_PASSENGER_ID,
            university_email: "passenger@student.university.edu",
            password_hash: "hash",
            full_name: "Test Passenger",
            phone_number: "2222222222",
            university_id: "PASS123"
        });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    let postedRideId;

    // -----------------------------
    // SECTION 1 — Ride Posting + Retrieval
    // -----------------------------
    describe("Ride Posting and Retrieval", () => {
        it("POST /api/rides creates a ride (201)", async () => {
            const departureTime = new Date(Date.now() + 86400000).toISOString(); // Tomorrow

            const res = await request(app)
                .post("/api/rides")
                .set("Authorization", "Bearer driver_token")
                .send({
                    start_location: "Campus Gate",
                    end_location: "City Mall",
                    departure_time: departureTime,
                    vehicle_type: "Sedan",
                    available_seats: 4
                })
                .expect(201);

            expect(res.body.success).toBe(true);
            expect(res.body.ride.driver_id).toBe(TEST_DRIVER_ID);

            postedRideId = res.body.ride.id;
        });

        it("GET /api/rides returns rides with driver info (200)", async () => {
            const res = await request(app).get("/api/rides").expect(200);

            expect(res.body.success).toBe(true);

            const ride = res.body.rides.find(r => r.id === postedRideId);

            expect(ride.driver.full_name).toBe("Test Driver");
        });
    });

    // -----------------------------
    // SECTION 2 — Booking Logic
    // -----------------------------
    describe("Ride Booking Logic", () => {
        it("Books a seat successfully (201)", async () => {
            const res = await request(app)
                .post(`/api/rides/${postedRideId}/book`)
                .set("Authorization", "Bearer passenger_token")
                .send({ seats_booked: 1 })
                .expect(201);

            expect(res.body.message).toBe("Ride booked successfully!");

            const updatedRide = await Ride.findByPk(postedRideId);
            expect(updatedRide.available_seats).toBe(3);
        });

        it("Prevents duplicate booking (400)", async () => {
            const res = await request(app)
                .post(`/api/rides/${postedRideId}/book`)
                .set("Authorization", "Bearer passenger_token")
                .send({ seats_booked: 1 })
                .expect(400);

            expect(res.body.message).toBe("You have already booked this ride");
        });

        it("Fails when not enough seats (400)", async () => {
            // Force available seats = 0
            await Ride.update(
                { available_seats: 0 },
                { where: { id: postedRideId } }
            );

            const res = await request(app)
                .post(`/api/rides/${postedRideId}/book`)
                .set("Authorization", "Bearer passenger_token")
                .send({ seats_booked: 1 })
                .expect(400);

            expect(res.body.message).toBe("Not enough seats available");
        });
    });
});

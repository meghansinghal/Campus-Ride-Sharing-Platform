// tests/unit/authMiddleware.extra.test.js

const { authMiddleware } = require("../../src/middleware/auth");
const jwt = require("jsonwebtoken");

jest.mock("jsonwebtoken");

// ⭐ Add this block RIGHT HERE
beforeAll(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
});

afterAll(() => {
    console.error.mockRestore();
});
// ⭐ End patch

describe("Auth Middleware - missing branches", () => {
    let req, res, next;

    beforeEach(() => {
        req = { headers: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        next = jest.fn();
    });

    test("should return 401 when no Authorization header", () => {
        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: "Access denied. No token provided." });
    });

    test("should return 401 on malformed header", () => {
        req.headers.authorization = "InvalidTokenFormat";

        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
    });

    test("should return 401 for expired token", () => {
        req.headers.authorization = "Bearer fakeToken";
        jwt.verify.mockImplementation(() => {
            const err = new Error("expired");
            err.name = "TokenExpiredError";
            throw err;
        });

        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: "Token expired." });
    });

    test("should return 401 for invalid token", () => {
        req.headers.authorization = "Bearer fakeToken";

        jwt.verify.mockImplementation(() => {
            const err = new Error("invalid");
            err.name = "JsonWebTokenError";
            throw err;
        });

        authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: "Invalid token." });
    });
});

// tests/unit/userController.unit.test.js
const userController = require("../../src/controllers/userController");
const httpMocks = require("node-mocks-http");

// Mock the User Sequelize model
jest.mock("../../src/models/User", () => ({
  findByPk: jest.fn(),
  update: jest.fn()
}));

const mockUserModel = require("../../src/models/User");

describe("User Controller - unit", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getProfile", () => {
    it("returns 200 and user when user exists", async () => {
      const fakeUser = {
        id: 42,
        university_email: "a@b.edu",
        full_name: "Alice",
        phone_number: "999",
        university_id: "U123",
        created_at: new Date(),
        updated_at: new Date()
      };
      mockUserModel.findByPk.mockResolvedValue(fakeUser);

      const req = httpMocks.createRequest({
        method: "GET",
        url: "/api/user/profile",
        user: { userId: 42 }
      });
      const res = httpMocks.createResponse();

      await userController.getProfile(req, res);

      expect(mockUserModel.findByPk).toHaveBeenCalledWith(42, expect.any(Object));
      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.user).toBeDefined();
      expect(data.user.id).toBe(42);
    });

    it("returns 404 when user not found", async () => {
      mockUserModel.findByPk.mockResolvedValue(null);

      const req = httpMocks.createRequest({ user: { userId: 999 } });
      const res = httpMocks.createResponse();

      await userController.getProfile(req, res);

      expect(res.statusCode).toBe(404);
      expect(res._getJSONData()).toEqual({ error: "User not found" });
    });

    it("returns 500 on exception", async () => {
      mockUserModel.findByPk.mockRejectedValue(new Error("db error"));

      const req = httpMocks.createRequest({ user: { userId: 1 } });
      const res = httpMocks.createResponse();

      await userController.getProfile(req, res);

      expect(res.statusCode).toBe(500);
      expect(res._getJSONData()).toEqual({ error: "Internal server error" });
    });
  });

  describe("updateProfile", () => {
    it("returns 400 if no fields provided", async () => {
      const req = httpMocks.createRequest({ user: { userId: 1 }, body: {} });
      const res = httpMocks.createResponse();

      await userController.updateProfile(req, res);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData()).toEqual({
        error: "At least one field must be provided for update"
      });
    });

    it("updates and returns updated user on success", async () => {
      const updatedUser = {
        id: 7,
        university_email: "u@uni.edu",
        full_name: "Updated Name",
        phone_number: "12345",
        university_id: "U777",
        updated_at: new Date()
      };

      // User.update returns [affectedRows]
      mockUserModel.update.mockResolvedValue([1]);
      mockUserModel.findByPk.mockResolvedValue(updatedUser);

      const req = httpMocks.createRequest({
        user: { userId: 7 },
        body: { full_name: "Updated Name", phone_number: "12345" }
      });
      const res = httpMocks.createResponse();

      await userController.updateProfile(req, res);

      expect(mockUserModel.update).toHaveBeenCalledWith(
        expect.objectContaining({
          full_name: "Updated Name",
          phone_number: "12345",
          university_id: undefined
        }),
        expect.objectContaining({ where: { id: 7 } })
      );

      expect(res.statusCode).toBe(200);
      const data = res._getJSONData();
      expect(data.message).toBe("Profile updated successfully");
      expect(data.user).toBeDefined();
      expect(data.user.id).toBe(7);
    });

    it("returns 404 if no rows affected", async () => {
      mockUserModel.update.mockResolvedValue([0]);

      const req = httpMocks.createRequest({
        user: { userId: 9999 },
        body: { full_name: "Nobody" }
      });
      const res = httpMocks.createResponse();

      await userController.updateProfile(req, res);

      expect(res.statusCode).toBe(404);
      expect(res._getJSONData()).toEqual({ error: "User not found" });
    });

    it("returns 500 on exception", async () => {
      mockUserModel.update.mockRejectedValue(new Error("boom"));

      const req = httpMocks.createRequest({
        user: { userId: 3 },
        body: { full_name: "Err" }
      });
      const res = httpMocks.createResponse();

      await userController.updateProfile(req, res);

      expect(res.statusCode).toBe(500);
      expect(res._getJSONData()).toEqual({ error: "Internal server error" });
    });
  });
});

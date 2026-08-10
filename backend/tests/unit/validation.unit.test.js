// tests/unit/validation.unit.test.js

const {
  registerValidation,
  loginValidation,
  profileUpdateValidation
} = require("../../src/middleware/validation");

describe("Validation Middleware - registration & login & profile", () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  // ---------- registerValidation tests ----------
  test("registerValidation - should fail when email missing", () => {
    req.body = {
      password: "Abc12345!",
      full_name: "Test",
      phone_number: "1234567890"
    };

    registerValidation(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: "Validation failed" })
    );
    expect(next).not.toHaveBeenCalled();
  });

  test("registerValidation - should fail for invalid email format / domain", () => {
    req.body = {
      university_email: "notanemail",
      password: "Abc12345!",
      full_name: "Test"
    };

    registerValidation(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("registerValidation - should fail for weak password", () => {
    req.body = {
      university_email: "test@university.edu",
      password: "123", // weak
      full_name: "Test"
    };

    registerValidation(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("registerValidation - should pass for valid registration body", () => {
    req.body = {
      university_email: "alice@student.university.edu",
      password: "Abc12345!",
      full_name: "Alice",
      phone_number: "+911234567890",
      university_id: "PES001"
    };

    registerValidation(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  // ---------- loginValidation tests ----------
  test("loginValidation - should fail when email missing", () => {
    req.body = { password: "Abc12345!" };

    loginValidation(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("loginValidation - should pass for valid login body", () => {
    req.body = { university_email: "bob@university.edu", password: "pass" };

    loginValidation(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  // ---------- profileUpdateValidation tests ----------
  test("profileUpdateValidation - should fail for invalid phone", () => {
    req.body = { phone_number: "badphone" };

    profileUpdateValidation(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("profileUpdateValidation - should pass for valid profile update body", () => {
    req.body = {
      full_name: "New Name",
      phone_number: "+91 98765 43210",
      university_id: "PES002"
    };

    profileUpdateValidation(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});

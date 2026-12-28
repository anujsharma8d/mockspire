const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("../models/User");

const bcrypt = require("bcrypt");
const User = require("../models/User");
const app = require("../app");

describe("Authentication routes (/api/auth)", () => {
  describe("POST /api/auth/signup", () => {
    it("creates a new user with a hashed password and returns 201", async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue("hashed-password");
      const saveMock = jest.fn().mockResolvedValue(true);
      User.mockImplementation((doc) => ({ ...doc, save: saveMock }));

      const res = await request(app)
        .post("/api/auth/signup")
        .send({ name: "Test User", email: "test@example.com", password: "Password123!" });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: "Signup successful" });
      expect(bcrypt.hash).toHaveBeenCalledWith("Password123!", 10);
      expect(User).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@example.com",
        password: "hashed-password",
      });
      expect(saveMock).toHaveBeenCalledTimes(1);
    });

    it("returns 400 when the email is already registered", async () => {
      User.findOne.mockResolvedValue({ _id: "existing-id", email: "test@example.com" });

      const res = await request(app)
        .post("/api/auth/signup")
        .send({ name: "Test User", email: "test@example.com", password: "Password123!" });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "User already exist" });
      expect(bcrypt.hash).not.toHaveBeenCalled();
    });

    it("returns 500 when database lookup fails", async () => {
      User.findOne.mockRejectedValue(new Error("DB connection failed"));

      const res = await request(app)
        .post("/api/auth/signup")
        .send({ name: "Test User", email: "test@example.com", password: "Password123!" });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: "DB connection failed" });
    });
  });

  describe("POST /api/auth/login", () => {
    it("returns 200 and a valid signed JWT on correct credentials", async () => {
      User.findOne.mockResolvedValue({
        _id: "user-id-1",
        email: "test@example.com",
        password: "hashed-password",
      });
      bcrypt.compare.mockResolvedValue(true);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "Password123!" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Login successful");
      expect(typeof res.body.token).toBe("string");

      const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
      expect(decoded.id).toBe("user-id-1");
    });

    it("returns 400 when user does not exist", async () => {
      User.findOne.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "missing@example.com", password: "Password123!" });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "User not found" });
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it("returns 400 when password is incorrect", async () => {
      User.findOne.mockResolvedValue({
        _id: "user-id-1",
        email: "test@example.com",
        password: "hashed-password",
      });
      bcrypt.compare.mockResolvedValue(false);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "WrongPassword" });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "Incorrect Password" });
    });
  });

  describe("GET /api/auth/verify", () => {
    it("returns 401 when no token is provided", async () => {
      const res = await request(app).get("/api/auth/verify");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: "Access denied" });
    });

    it("returns 401 when token is invalid", async () => {
      const res = await request(app)
        .get("/api/auth/verify")
        .set("Authorization", "Bearer invalid.jwt.token");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: "Invalid Token" });
    });

    it("returns 401 when token is valid but user no longer exists", async () => {
      const token = jwt.sign({ id: "deleted-user" }, process.env.JWT_SECRET, { expiresIn: "1h" });
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

      const res = await request(app)
        .get("/api/auth/verify")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ success: false, message: "User not found" });
    });

    it("returns 200 and user profile without password for a valid token", async () => {
      const token = jwt.sign({ id: "user-id-1" }, process.env.JWT_SECRET, { expiresIn: "1h" });
      const selectMock = jest.fn().mockResolvedValue({
        _id: "user-id-1",
        name: "Test User",
        email: "test@example.com",
      });
      User.findById.mockReturnValue({ select: selectMock });

      const res = await request(app)
        .get("/api/auth/verify")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(selectMock).toHaveBeenCalledWith("-password");
      expect(res.body).toEqual({
        success: true,
        user: { _id: "user-id-1", name: "Test User", email: "test@example.com" },
      });
    });
  });
});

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

  describe("input validation", () => {
    const valid = { name: "Test User", email: "test@example.com", password: "Password123!" };

    test.each([
      ["signup", "name", "Name is required"],
      ["signup", "email", "Email is required"],
      ["signup", "password", "Password is required"],
      ["login", "email", "Email is required"],
      ["login", "password", "Password is required"],
    ])("POST /%s returns 400 when %s is missing", async (route, field, message) => {
      const { [field]: _omitted, ...body } = valid;

      const res = await request(app).post(`/api/auth/${route}`).send(body);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message });
      expect(User.findOne).not.toHaveBeenCalled();
    });

    test.each(["signup", "login"])("POST /%s returns 400 when no body is sent", async (route) => {
      const res = await request(app).post(`/api/auth/${route}`);

      expect(res.status).toBe(400);
    });

    it("rejects a malformed signup email", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({ ...valid, email: "not-an-email" });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "Email is invalid" });
    });

    it("rejects non-string credentials instead of passing them to the query", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: { $ne: null }, password: "Password123!" });

      expect(res.status).toBe(400);
      expect(User.findOne).not.toHaveBeenCalled();
    });
  });

  describe("email normalization", () => {
    // Behave like the collection for both exact and case-insensitive lookups.
    const storeUsers = (...emails) => {
      User.findOne.mockImplementation(async ({ email }) => {
        const match = emails.find((stored) =>
          email instanceof RegExp ? email.test(stored) : stored === email
        );
        return match ? { _id: match, email: match, password: "hashed-password" } : null;
      });
    };

    const login = (email) =>
      request(app).post("/api/auth/login").send({ email, password: "Password123!" });

    beforeEach(() => {
      bcrypt.compare.mockResolvedValue(true);
    });

    it("stores a trimmed, lowercase email on signup", async () => {
      storeUsers();
      bcrypt.hash.mockResolvedValue("hashed-password");
      User.mockImplementation((doc) => ({ ...doc, save: jest.fn().mockResolvedValue(true) }));

      const res = await request(app)
        .post("/api/auth/signup")
        .send({ name: " Test User ", email: "  User@Example.com ", password: " Pass word1! " });

      expect(res.status).toBe(201);
      expect(User).toHaveBeenCalledWith({
        name: "Test User",
        email: "user@example.com",
        password: "hashed-password",
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(" Pass word1! ", 10);
    });

    it("logs in regardless of email case and surrounding whitespace", async () => {
      storeUsers("user@example.com");

      const res = await login("  User@Example.com ");

      expect(res.status).toBe(200);
      expect(jwt.verify(res.body.token, process.env.JWT_SECRET).id).toBe("user@example.com");
    });

    test.each(["User@Example.com", "user@example.com"])(
      "lets an existing mixed-case account log in as %s",
      async (typed) => {
        storeUsers("User@Example.com");

        const res = await login(typed);

        expect(res.status).toBe(200);
        expect(jwt.verify(res.body.token, process.env.JWT_SECRET).id).toBe("User@Example.com");
      }
    );

    it("prefers the exact address when old accounts differ only by case", async () => {
      storeUsers("user@example.com", "User@Example.com");

      const res = await login("User@Example.com");

      expect(jwt.verify(res.body.token, process.env.JWT_SECRET).id).toBe("User@Example.com");
    });

    it("rejects a signup that duplicates an existing account in a different case", async () => {
      storeUsers("User@Example.com");

      const res = await request(app)
        .post("/api/auth/signup")
        .send({ name: "Test User", email: "USER@example.com", password: "Password123!" });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "User already exist" });
    });

    it("treats regex characters in the email literally", async () => {
      storeUsers("userXname@example.com");

      const res = await login("user.name@example.com");

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "User not found" });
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

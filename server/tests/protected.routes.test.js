const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("../models/User");
jest.mock("../services/deleteAccountService", () => jest.fn());

const User = require("../models/User");
const deleteAccountService = require("../services/deleteAccountService");
const app = require("../app");

function makeToken(id = "user-id-42", secret = process.env.JWT_SECRET, options = { expiresIn: "1h" }) {
  return jwt.sign({ id }, secret, options);
}

describe("Protected routes authorization", () => {
  const protectedEndpoints = [
    ["get", "/api/auth/dashboard"],
    ["get", "/api/auth/interview"],
    ["get", "/api/interview"],
    ["post", "/api/interview/start"],
    ["get", "/api/results/recent"],
    ["get", "/api/results/stats"],
    ["get", "/api/insights"],
    ["delete", "/api/account"],
  ];

  test.each(protectedEndpoints)(
    "%s %s rejects requests without an Authorization header (401)",
    async (method, path) => {
      const res = await request(app)[method](path);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: "Access denied" });
    }
  );

  test.each(protectedEndpoints)(
    "%s %s rejects requests with an invalid JWT (401)",
    async (method, path) => {
      const res = await request(app)
        [method](path)
        .set("Authorization", "Bearer tampered.token.value");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: "Invalid Token" });
    }
  );

  test.each(protectedEndpoints)(
    "%s %s rejects requests with an expired JWT (401)",
    async (method, path) => {
      const expired = makeToken("user-id-42", process.env.JWT_SECRET, { expiresIn: -5 });
      const res = await request(app)
        [method](path)
        .set("Authorization", `Bearer ${expired}`);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: "Invalid Token" });
    }
  );

  describe("Authenticated access with a valid JWT", () => {
    it("GET /api/auth/dashboard returns 200 with user profile", async () => {
      const token = makeToken("user-id-42");
      const selectMock = jest.fn().mockResolvedValue({
        _id: "user-id-42",
        name: "Aniket",
        email: "aniket@example.com",
      });
      User.findById.mockReturnValue({ select: selectMock });

      const res = await request(app)
        .get("/api/auth/dashboard")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(User.findById).toHaveBeenCalledWith("user-id-42");
      expect(selectMock).toHaveBeenCalledWith("-password");
      expect(res.body).toEqual({
        success: true,
        user: { _id: "user-id-42", name: "Aniket", email: "aniket@example.com" },
      });
    });

    it("GET /api/auth/interview returns 200 { success: true }", async () => {
      const token = makeToken("user-id-42");

      const res = await request(app)
        .get("/api/auth/interview")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ success: true });
    });

    it("DELETE /api/account deletes the authenticated user's account and returns 200", async () => {
      const token = makeToken("user-id-42");
      deleteAccountService.mockResolvedValue(undefined);

      const res = await request(app)
        .delete("/api/account")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(deleteAccountService).toHaveBeenCalledWith("user-id-42");
      expect(res.body).toEqual({
        success: true,
        message: "Account deleted successfully",
      });
    });
  });
});

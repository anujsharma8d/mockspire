const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../models/InterviewSession");

const InterviewSession = require("../models/InterviewSession");
const app = require("../app");

const SESSION_ID = "64b7f0c2a1b2c3d4e5f60718";
const OWNER_ID = "64b7f0c2a1b2c3d4e5f60001";
const OTHER_USER_ID = "64b7f0c2a1b2c3d4e5f60002";

const storedSession = {
  _id: SESSION_ID,
  user: OWNER_ID,
  role: "Backend Developer",
  resumeContext: { skills: ["Node.js"] },
};

const getAs = (userId, sessionId) =>
  request(app)
    .get(`/api/interview/${sessionId}`)
    .set(
      "Authorization",
      `Bearer ${jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1h" })}`
    );

describe("GET /api/interview/:sessionId ownership", () => {
  beforeEach(() => {
    // Behave like the collection: only match when every filter field matches.
    InterviewSession.findOne.mockImplementation((filter) => ({
      lean: jest.fn().mockResolvedValue(
        Object.entries(filter).every(([key, value]) => storedSession[key] === value)
          ? storedSession
          : null
      ),
    }));
  });

  it("returns 200 with the session for its owner", async () => {
    const res = await getAs(OWNER_ID, SESSION_ID);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ interview: storedSession });
  });

  it("returns 404 without session data for another authenticated user", async () => {
    const res = await getAs(OTHER_USER_ID, SESSION_ID);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Interview not found" });
  });

  it("returns 400 for a malformed session ID without querying the database", async () => {
    const res = await getAs(OWNER_ID, "not-an-id");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: "Invalid interview session ID" });
    expect(InterviewSession.findOne).not.toHaveBeenCalled();
  });
});

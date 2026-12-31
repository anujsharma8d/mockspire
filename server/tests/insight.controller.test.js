const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../models/Result");
jest.mock("../models/UserInsight");
jest.mock("../services/geminiService", () => ({
  generateInterviewQuestions: jest.fn(),
  generateInterviewFeedback: jest.fn(),
}));

const Result = require("../models/Result");
const UserInsight = require("../models/UserInsight");
const { generateInterviewFeedback } = require("../services/geminiService");
const { generateUserInsights } = require("../controllers/InsightController");
const app = require("../app");

const insights = {
  coreStrengths: [{ name: "Clarity", description: "Explains ideas clearly." }],
  focusAreas: [{ name: "Depth", description: "Add more detail." }],
};

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("User insights are keyed by the authenticated user", () => {
  let store;

  beforeEach(() => {
    store = new Map();
    Result.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue([{ overallFeedback: "Good interview." }]),
      }),
    });
    generateInterviewFeedback.mockResolvedValue(insights);
    UserInsight.findOneAndUpdate.mockImplementation(async (filter, update) => {
      store.set(filter.user, update);
      return update;
    });
    UserInsight.findOne.mockImplementation(async (filter) => store.get(filter.user) || null);
  });

  // The JWT payload only carries `id`, so `_id` is never present on req.user.
  const generateFor = async (id) => {
    const res = mockRes();
    await generateUserInsights({ user: { id } }, res);
    expect(res.status).toHaveBeenCalledWith(200);
  };

  it("upserts with { user: req.user.id }", async () => {
    await generateFor("user-1");

    expect(UserInsight.findOneAndUpdate).toHaveBeenCalledWith(
      { user: "user-1" },
      expect.objectContaining({ user: "user-1", basedOnInterviews: 1 }),
      expect.objectContaining({ upsert: true })
    );
  });

  it("keeps a separate document per user, readable through GET /api/insights", async () => {
    await generateFor("user-1");
    await generateFor("user-2");

    expect([...store.keys()]).toEqual(["user-1", "user-2"]);

    const token = jwt.sign({ id: "user-1" }, process.env.JWT_SECRET, { expiresIn: "1h" });
    const res = await request(app)
      .get("/api/insights")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...insights, basedOnInterviews: 1 });
  });
});

const mongoose = require("mongoose");

jest.mock("../models/Answer");
jest.mock("../models/Result");
jest.mock("../models/UserInsight");
jest.mock("../models/InterviewQuestion");
jest.mock("../models/InterviewSession");
jest.mock("../models/User");

const Answer = require("../models/Answer");
const Result = require("../models/Result");
const UserInsight = require("../models/UserInsight");
const InterviewQuestion = require("../models/InterviewQuestion");
const InterviewSession = require("../models/InterviewSession");
const User = require("../models/User");
const deleteAccountService = require("../services/deleteAccountService");

describe("deleteAccountService", () => {
  let dbSession;
  let calls;

  // Records the order of writes and the transaction each one ran in.
  const track = (name, result) => () => ({
    session: jest.fn(async (session) => {
      calls.push({ name, session });
      return result;
    }),
  });

  beforeEach(() => {
    calls = [];
    dbSession = {
      withTransaction: jest.fn((work) => work()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    jest.spyOn(mongoose, "startSession").mockResolvedValue(dbSession);

    InterviewSession.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        session: jest.fn((session) => {
          calls.push({ name: "findSessions", session });
          return { lean: jest.fn().mockResolvedValue([{ _id: "s1" }, { _id: "s2" }]) };
        }),
      }),
    });
    InterviewQuestion.deleteMany.mockImplementation(track("questions"));
    Answer.deleteMany.mockImplementation(track("answers"));
    Result.deleteMany.mockImplementation(track("results"));
    UserInsight.deleteMany.mockImplementation(track("insights"));
    InterviewSession.deleteMany.mockImplementation(track("sessions"));
    User.findByIdAndDelete.mockImplementation(track("user"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("deletes the questions that belong to the user's interview sessions", async () => {
    await expect(deleteAccountService("user-1")).resolves.toBe(true);

    expect(InterviewSession.find).toHaveBeenCalledWith({ user: "user-1" });
    expect(InterviewQuestion.deleteMany).toHaveBeenCalledWith({
      interviewId: { $in: ["s1", "s2"] },
    });
  });

  it("runs every step in the same transaction and looks up sessions before deleting them", async () => {
    await deleteAccountService("user-1");

    expect(calls.every(({ session }) => session === dbSession)).toBe(true);
    const order = calls.map(({ name }) => name);
    expect(order).toHaveLength(7);
    expect(order.indexOf("findSessions")).toBeLessThan(order.indexOf("questions"));
    expect(order.indexOf("questions")).toBeLessThan(order.indexOf("sessions"));
    expect(dbSession.endSession).toHaveBeenCalledTimes(1);
  });

  it("propagates failures so the transaction aborts, and still ends the session", async () => {
    InterviewQuestion.deleteMany.mockReturnValue({
      session: jest.fn().mockRejectedValue(new Error("write failed")),
    });

    await expect(deleteAccountService("user-1")).rejects.toThrow("write failed");
    expect(User.findByIdAndDelete).not.toHaveBeenCalled();
    expect(dbSession.endSession).toHaveBeenCalledTimes(1);
  });
});

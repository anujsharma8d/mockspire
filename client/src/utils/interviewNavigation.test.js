import { describe, expect, it } from "vitest";
import { getLoadedNextQuestion } from "./interviewNavigation";

const history = [{ _id: "q1" }, { _id: "q2" }, { _id: "q3" }];

describe("getLoadedNextQuestion", () => {
  it("steps forward through loaded questions after going back", () => {
    expect(getLoadedNextQuestion(history, 1)).toBe(history[1]);
    expect(getLoadedNextQuestion(history, 2)).toBe(history[2]);
  });

  it("returns null on the latest question so a new follow-up is requested", () => {
    expect(getLoadedNextQuestion(history, 3)).toBeNull();
    expect(getLoadedNextQuestion([], 1)).toBeNull();
  });
});

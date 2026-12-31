import { describe, expect, it } from "vitest";
import { addLoadedQuestion } from "./interviewNavigation";

const history = [{ _id: "q1" }, { _id: "q2" }, { _id: "q3" }];

describe("addLoadedQuestion", () => {
  it("adds a question that was not loaded yet to the end", () => {
    expect(addLoadedQuestion(history, { _id: "q4" })).toEqual([...history, { _id: "q4" }]);
  });

  it("keeps the history as it is when the question is already loaded", () => {
    expect(addLoadedQuestion(history, { _id: "q2" })).toBe(history);
  });

  it("keeps the history as it is when the server has no more questions", () => {
    expect(addLoadedQuestion(history, undefined)).toBe(history);
  });
});

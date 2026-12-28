import { describe, expect, it } from "vitest";
import { filterByRole } from "./filterByRole";

const results = [
  { _id: "3", role: "Frontend Developer" },
  { _id: "2", role: "Data Analyst" },
  { _id: "1", role: "Java Developer" },
  { _id: "0", role: null },
  { _id: "x" },
];

const ids = (query) => filterByRole(results, query).map((item) => item._id);

describe("filterByRole", () => {
  it("matches an exact role", () => {
    expect(ids("Data Analyst")).toEqual(["2"]);
  });

  it("matches part of a role", () => {
    expect(ids("data")).toEqual(["2"]);
  });

  it("ignores case", () => {
    expect(ids("frontend")).toEqual(["3"]);
    expect(ids("JAVA")).toEqual(["1"]);
  });

  it("returns every record for an empty or blank query", () => {
    expect(filterByRole(results, "")).toBe(results);
    expect(filterByRole(results, "   ")).toBe(results);
  });

  it("returns an empty list when nothing matches", () => {
    expect(ids("designer")).toEqual([]);
  });

  it("keeps the original order and does not mutate the input", () => {
    const copy = [...results];
    expect(ids("developer")).toEqual(["3", "1"]);
    expect(results).toEqual(copy);
  });
});

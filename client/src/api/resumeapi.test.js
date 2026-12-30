import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "./axios";
import { parseResume } from "./resumeapi";

vi.mock("./axios", () => ({
  default: {
    post: vi.fn(),
  },
}));

describe("parseResume", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", {
      getItem: vi.fn(() => "jwt-token-123"),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("posts FormData with only the resume field, attaches Bearer auth, and omits manual Content-Type", async () => {
    const parsed = {
      skills: ["React", "Node.js"],
      experience: ["Frontend Engineer"],
      projects: [],
      education: [],
      certifications: [],
    };
    api.post.mockResolvedValue({ data: { resume: parsed } });

    const file = new Blob(["%PDF-1.4"], { type: "application/pdf" });
    const result = await parseResume(file);

    expect(result).toEqual(parsed);
    expect(api.post).toHaveBeenCalledTimes(1);

    const [url, body, config] = api.post.mock.calls[0];
    expect(url).toBe("/api/resume/parse");
    expect(body).toBeInstanceOf(FormData);
    expect([...body.keys()]).toEqual(["resume"]);
    expect(body.get("resume")).toBeInstanceOf(Blob);
    expect(config.headers).toEqual({
      Authorization: "Bearer jwt-token-123",
    });
    expect(config.headers["Content-Type"]).toBeUndefined();
  });
});

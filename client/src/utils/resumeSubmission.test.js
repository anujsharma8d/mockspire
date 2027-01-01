import { describe, expect, it, vi } from "vitest";
import {
  hasSufficientParsedResume,
  submitResumeInterviewSetup,
} from "./resumeSubmission";

const SAMPLE_PARSED_RESUME = {
  skills: ["React", "JavaScript"],
  experience: ["Software Engineer at Acme"],
  projects: ["Mockspire"],
  education: ["B.Tech"],
  certifications: [],
};

function createBaseParams(overrides = {}) {
  return {
    file: { name: "resume.pdf", type: "application/pdf", size: 1024 },
    cachedParsedResume: null,
    mode: "video",
    interviewType: "Technical",
    questionCount: 10,
    language: "es-ES",
    parseResumeFn: vi.fn().mockResolvedValue(SAMPLE_PARSED_RESUME),
    startInterviewFn: vi
      .fn()
      .mockResolvedValue({ data: { sessionId: "session-42" } }),
    onParsedResume: vi.fn(),
    onStepChange: vi.fn(),
    onError: vi.fn(),
    onSuccessToast: vi.fn(),
    clearAuthToken: vi.fn(),
    navigate: vi.fn(),
    ...overrides,
  };
}

describe("hasSufficientParsedResume", () => {
  it("returns false when only certifications or empty sections exist", () => {
    expect(hasSufficientParsedResume(null)).toBe(false);
    expect(
      hasSufficientParsedResume({
        skills: [],
        experience: [],
        projects: [],
        education: [],
        certifications: ["AWS Certified Developer"],
      })
    ).toBe(false);
  });

  it("returns true when at least one core resume section is populated", () => {
    expect(
      hasSufficientParsedResume({
        skills: ["Node.js"],
        experience: [],
        projects: [],
        education: [],
        certifications: [],
      })
    ).toBe(true);
  });
});

describe("submitResumeInterviewSetup", () => {
  it("parses resume, starts interview without role/difficulty, and navigates to /interview/:sessionId", async () => {
    const params = createBaseParams();

    const result = await submitResumeInterviewSetup(params);

    expect(result).toEqual({ ok: true, sessionId: "session-42" });
    expect(params.parseResumeFn).toHaveBeenCalledWith(params.file);
    expect(params.onParsedResume).toHaveBeenCalledWith(SAMPLE_PARSED_RESUME);
    expect(params.startInterviewFn).toHaveBeenCalledWith({
      mode: "video",
      interviewType: "Technical",
      questionCount: 10,
      language: "es-ES",
      resumeData: SAMPLE_PARSED_RESUME,
    });
    expect(params.navigate).toHaveBeenCalledWith("/interview/session-42?mode=video");
    expect(params.onStepChange).toHaveBeenNthCalledWith(1, "parsing");
    expect(params.onStepChange).toHaveBeenNthCalledWith(2, "starting");
    expect(params.onStepChange).toHaveBeenLastCalledWith("");
    expect(params.onError).not.toHaveBeenCalled();
  });

  it("blocks interview start when parsed sections contain only certifications", async () => {
    const params = createBaseParams({
      parseResumeFn: vi.fn().mockResolvedValue({
        skills: [],
        experience: [],
        projects: [],
        education: [],
        certifications: ["AWS SAA"],
      }),
    });

    const result = await submitResumeInterviewSetup(params);

    expect(result).toEqual({ ok: false });
    expect(params.startInterviewFn).not.toHaveBeenCalled();
    expect(params.onParsedResume).not.toHaveBeenCalled();
    expect(params.navigate).not.toHaveBeenCalled();
    expect(params.onError).toHaveBeenCalledWith(
      expect.stringContaining("skills, experience, projects, or education")
    );
    expect(params.onStepChange).toHaveBeenLastCalledWith("");
  });

  it.each([
    [413, "File must be 2 MB or smaller"],
    [415, "Only PDF files are allowed"],
    [422, "Resume must be 10 pages or fewer"],
  ])(
    "surfaces backend %i parse error without starting interview",
    async (status, message) => {
      const params = createBaseParams({
        parseResumeFn: vi.fn().mockRejectedValue({
          response: { status, data: { message } },
        }),
      });

      const result = await submitResumeInterviewSetup(params);

      expect(result).toEqual({ ok: false });
      expect(params.startInterviewFn).not.toHaveBeenCalled();
      expect(params.navigate).not.toHaveBeenCalled();
      expect(params.onError).toHaveBeenCalledWith(message);
      expect(params.onStepChange).toHaveBeenLastCalledWith("");
    }
  );

  it("reports start API failure and allows retry with cached parsed resume", async () => {
    const startInterviewFn = vi
      .fn()
      .mockRejectedValueOnce({
        response: { status: 500, data: { message: "AI service busy" } },
      })
      .mockResolvedValueOnce({ data: { sessionId: "session-retry" } });

    const firstParams = createBaseParams({ startInterviewFn });
    const firstResult = await submitResumeInterviewSetup(firstParams);

    expect(firstResult).toEqual({ ok: false });
    expect(firstParams.onParsedResume).toHaveBeenCalledWith(
      SAMPLE_PARSED_RESUME
    );
    expect(firstParams.onError).toHaveBeenCalledWith("AI service busy");
    expect(firstParams.navigate).not.toHaveBeenCalled();

    const retryParams = createBaseParams({
      cachedParsedResume: SAMPLE_PARSED_RESUME,
      startInterviewFn,
    });
    const retryResult = await submitResumeInterviewSetup(retryParams);

    expect(retryResult).toEqual({ ok: true, sessionId: "session-retry" });
    expect(retryParams.parseResumeFn).not.toHaveBeenCalled();
    expect(retryParams.navigate).toHaveBeenCalledWith(
      "/interview/session-retry?mode=video"
    );
  });

  it("clears token and redirects to /login with replace on 401 during parse or start", async () => {
    const parseAuthParams = createBaseParams({
      parseResumeFn: vi.fn().mockRejectedValue({
        response: { status: 401, data: { message: "Invalid Token" } },
      }),
    });

    const parseAuthResult = await submitResumeInterviewSetup(parseAuthParams);

    expect(parseAuthResult).toEqual({ ok: false, authExpired: true });
    expect(parseAuthParams.clearAuthToken).toHaveBeenCalledTimes(1);
    expect(parseAuthParams.onError).toHaveBeenCalledWith(
      "Session expired. Please log in again.",
      { isAuthExpired: true }
    );
    expect(parseAuthParams.navigate).toHaveBeenCalledWith("/login", {
      replace: true,
    });

    const startAuthParams = createBaseParams({
      startInterviewFn: vi.fn().mockRejectedValue({
        response: { status: 401, data: { message: "Access denied" } },
      }),
    });

    const startAuthResult = await submitResumeInterviewSetup(startAuthParams);

    expect(startAuthResult).toEqual({ ok: false, authExpired: true });
    expect(startAuthParams.clearAuthToken).toHaveBeenCalledTimes(1);
    expect(startAuthParams.navigate).toHaveBeenCalledWith("/login", {
      replace: true,
    });
  });
});

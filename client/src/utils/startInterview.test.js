import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));
vi.mock("../api/interviewapi", () => ({ default: { startInterview: vi.fn() } }));

import { toast } from "react-toastify";
import interviewApi from "../api/interviewapi";
import { startInterview } from "./startInterview";

const setup = { interviewType: "Technical", role: "Backend Developer", difficulty: "Easy", questionCount: 5 };
const fallback = "Failed to start interview. Please try again.";

describe("startInterview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the session ID without an error toast on success", async () => {
    interviewApi.startInterview.mockResolvedValue({ data: { sessionId: "s1" } });

    await expect(startInterview(setup)).resolves.toBe("s1");
    expect(interviewApi.startInterview).toHaveBeenCalledWith(setup);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("shows the server's message when the request is rejected", async () => {
    interviewApi.startInterview.mockRejectedValue({ response: { data: { message: "Missing role" } } });

    await expect(startInterview(setup)).resolves.toBeNull();
    expect(toast.error).toHaveBeenCalledWith("Missing role");
  });

  it("shows a fallback message when the server is unreachable", async () => {
    interviewApi.startInterview.mockRejectedValue(new Error("Network Error"));

    await expect(startInterview(setup)).resolves.toBeNull();
    expect(toast.error).toHaveBeenCalledWith(fallback);
  });

  it("shows a fallback message when the response has no session ID", async () => {
    interviewApi.startInterview.mockResolvedValue({ data: {} });

    await expect(startInterview(setup)).resolves.toBeNull();
    expect(toast.error).toHaveBeenCalledWith(fallback);
  });
});

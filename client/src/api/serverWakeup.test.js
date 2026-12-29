import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { toast } from "react-toastify";
import { trackServerResponse } from "./serverWakeup";

vi.mock("react-toastify", () => ({
    toast: { loading: vi.fn(() => "notice"), dismiss: vi.fn() }
}));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

it("keeps fast responses silent and preserves the result", async () => {
    await expect(trackServerResponse(Promise.resolve("ok"))).resolves.toBe("ok");
    vi.advanceTimersByTime(5000);
    expect(toast.loading).not.toHaveBeenCalled();
    expect(toast.dismiss).not.toHaveBeenCalled();
});

it("clears the delayed notice and passes through the original error", async () => {
    const request = Promise.withResolvers();
    const result = trackServerResponse(request.promise);
    vi.advanceTimersByTime(2999);
    expect(toast.loading).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(toast.loading).toHaveBeenCalledOnce();

    const error = new Error("timeout");
    request.reject(error);
    await expect(result).rejects.toBe(error);
    expect(toast.dismiss).toHaveBeenCalledWith("notice");
});

it("shares one notice until the last slow request finishes", async () => {
    const first = Promise.withResolvers();
    const second = Promise.withResolvers();
    const a = trackServerResponse(first.promise);
    const b = trackServerResponse(second.promise);
    vi.advanceTimersByTime(3000);
    expect(toast.loading).toHaveBeenCalledOnce();
    first.resolve();
    await a;
    expect(toast.dismiss).not.toHaveBeenCalled();
    second.resolve();
    await b;
    expect(toast.dismiss).toHaveBeenCalledWith("notice");
});

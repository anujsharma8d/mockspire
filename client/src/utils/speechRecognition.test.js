import { describe, expect, it } from "vitest";
import { appendTranscript, getSpeechErrorMessage } from "./speechRecognition";

describe("appendTranscript", () => {
  it("keeps the typed answer in front of the spoken text", () => {
    expect(appendTranscript("Typed answer.", "spoken text")).toBe("Typed answer. spoken text");
  });

  it("does not add a second space after existing whitespace", () => {
    expect(appendTranscript("Typed answer.\n", "spoken text")).toBe("Typed answer.\nspoken text");
  });

  it("returns whichever side has text", () => {
    expect(appendTranscript("", "spoken text")).toBe("spoken text");
    expect(appendTranscript("Typed answer.", "")).toBe("Typed answer.");
  });
});

describe("getSpeechErrorMessage", () => {
  it("gives actionable messages for microphone problems", () => {
    expect(getSpeechErrorMessage("not-allowed")).toMatch(/allow it in your browser/i);
    expect(getSpeechErrorMessage("audio-capture")).toMatch(/no microphone/i);
    expect(getSpeechErrorMessage("no-speech")).toMatch(/no speech/i);
    expect(getSpeechErrorMessage("language-not-supported")).toMatch(/type your answer/i);
  });

  it("falls back for unknown codes and stays silent when aborted", () => {
    expect(getSpeechErrorMessage("something-new")).toMatch(/try again/i);
    expect(getSpeechErrorMessage("aborted")).toBeNull();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Minimal hook runtime, so the hook can be tested without adding a DOM environment.
const runtime = vi.hoisted(() => ({ slots: [], cursor: 0 }));

vi.mock("react", () => {
  const slot = (create) => {
    const index = runtime.cursor++;
    if (!(index in runtime.slots)) runtime.slots[index] = create();
    return index;
  };
  return {
    useRef: (initial) => runtime.slots[slot(() => ({ current: initial }))],
    useState: (initial) => {
      const index = slot(() => initial);
      return [runtime.slots[index], (value) => (runtime.slots[index] = value)];
    },
  };
});
vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

import { toast } from "react-toastify";
import * as speechModule from "./useSpeechRecognition";

const render = (language) => {
  runtime.cursor = 0;
  return speechModule.default(language);
};

const speak = (recognition, text, isFinal = true) =>
  recognition.onresult({
    resultIndex: 0,
    results: [Object.assign([{ transcript: text }], { isFinal })],
  });

describe("useSpeechRecognition", () => {
  let recognitions;

  beforeEach(() => {
    runtime.slots = [];
    recognitions = [];
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    class SpeechRecognition {
      constructor() {
        recognitions.push(this);
      }
      start() {
        this.onstart();
      }
      stop() {}
    }
    vi.stubGlobal("window", { SpeechRecognition });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("recognizes speech in the interview language, or English by default", () => {
    render("pt-BR").startListening();
    render("pt-BR").stopListening();
    render().startListening();

    expect(recognitions.map((recognition) => recognition.lang)).toEqual(["pt-BR", "en-US"]);
  });

  it("appends interim and final speech to the text that was already typed", () => {
    render().startListening("Typed answer.");
    expect(render().isListening).toBe(true);

    speak(recognitions[0], "spoken", false);
    expect(render().transcript).toBe("Typed answer. spoken");

    speak(recognitions[0], "spoken words");
    expect(render().transcript.trim()).toBe("Typed answer. spoken words");
  });

  it("keeps earlier speech when Speak is toggled off and on again", () => {
    render().startListening("Typed answer.");
    speak(recognitions[0], "first");
    render().stopListening();

    render().startListening(render().transcript);
    speak(recognitions[1], "second");

    expect(render().transcript.trim()).toBe("Typed answer. first second");
  });

  it("keeps the last words that arrive just after stopping", () => {
    render().startListening("Typed answer.");
    render().stopListening();
    speak(recognitions[0], "last words");

    expect(render().transcript.trim()).toBe("Typed answer. last words");
  });

  it("ignores late results after a reset so they cannot reach the next question", () => {
    render().startListening("Answer one.");
    render().stopListening();
    render().resetTranscript();
    speak(recognitions[0], "late words");

    expect(render().transcript).toBe("");
  });

  it.each(["not-allowed", "audio-capture", "no-speech", "language-not-supported"])(
    "shows a toast and stops listening on %s",
    (error) => {
      render().startListening("");
      recognitions[0].onerror({ error });

      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(render().isListening).toBe(false);
    }
  );

  it("does not show a toast when recognition is aborted", () => {
    render().startListening("");
    recognitions[0].onerror({ error: "aborted" });

    expect(toast.error).not.toHaveBeenCalled();
  });
});

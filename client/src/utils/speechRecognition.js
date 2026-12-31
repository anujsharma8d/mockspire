const ERROR_MESSAGES = {
  "not-allowed":
    "Microphone access is blocked. Allow it in your browser's site settings and try again.",
  "service-not-allowed":
    "Speech recognition is blocked. Allow microphone access in your browser's site settings and try again.",
  "audio-capture": "No microphone was found. Connect one and try again.",
  "no-speech": "No speech was detected. Click Speak and try again.",
  "language-not-supported":
    "Your browser can't recognize speech in this interview's language. Type your answer instead.",
  network: "Speech recognition needs an internet connection. Check your connection and try again.",
};

/**
 * Maps a SpeechRecognition error code to a message for the user.
 * Returns null for "aborted", which only means that recognition was stopped.
 */
export function getSpeechErrorMessage(code) {
  if (code === "aborted") return null;
  return ERROR_MESSAGES[code] || "Speech recognition failed. Please try again.";
}

/** Appends spoken text to the answer that was there before recognition started. */
export function appendTranscript(existingText, spokenText) {
  if (!existingText || !spokenText) return existingText || spokenText;
  return /\s$/.test(existingText) ? existingText + spokenText : `${existingText} ${spokenText}`;
}

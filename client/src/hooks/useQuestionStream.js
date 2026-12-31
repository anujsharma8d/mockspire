import { useState, useEffect, useCallback } from "react";

/**
 * Custom hook to stream question text with a natural conversational typewriter effect.
 * Remembers viewed questions so navigating back with "Previous" displays immediately.
 * Allows clicking to skip/instant-reveal.
 *
 * @param {string} fullText - Full question string
 * @param {string|number} questionId - Unique ID of the question
 * @param {Object} options - Configuration options
 * @returns {{ displayedText: string, isStreaming: boolean, skipStreaming: () => void }}
 */
export const useQuestionStream = (fullText = "", questionId = null, options = {}) => {
  const { wordDelayMs = 28, enabled = true } = options;

  const streamKey = `${questionId}:${fullText}`;
  const [progress, setProgress] = useState({ streamKey: null, text: "" });

  // Track already streamed questions so we don't re-stream on "Previous" or back-navigation
  const [streamedKeys, setStreamedKeys] = useState(() => new Set());

  const isStreaming = Boolean(fullText) && enabled && !streamedKeys.has(streamKey);

  const skipStreaming = useCallback(() => {
    setStreamedKeys((keys) => new Set(keys).add(streamKey));
  }, [streamKey]);

  useEffect(() => {
    if (!isStreaming) return;

    // Split into tokens preserving whitespace (e.g., words and spaces)
    const tokens = fullText.split(/(\s+)/);
    let index = 0;
    let accumulated = "";
    let timer = null;

    const step = () => {
      if (index < tokens.length) {
        accumulated += tokens[index];
        setProgress({ streamKey, text: accumulated });
        index++;

        // Add a slight micro-pause after punctuation for natural cadence
        const lastToken = tokens[index - 1] || "";
        const isPunctuation = /[.?!,]$/.test(lastToken.trim());
        const delay = isPunctuation ? wordDelayMs + 40 : wordDelayMs;

        timer = setTimeout(step, delay);
      } else {
        skipStreaming();
      }
    };

    timer = setTimeout(step, wordDelayMs);

    return () => clearTimeout(timer);
  }, [fullText, streamKey, wordDelayMs, isStreaming, skipStreaming]);

  const streamedText = progress.streamKey === streamKey ? progress.text : "";

  return {
    displayedText: isStreaming ? streamedText : fullText || "",
    isStreaming,
    skipStreaming
  };
};

export default useQuestionStream;

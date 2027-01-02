import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  appendTranscript,
  getSpeechErrorMessage,
} from "../utils/speechRecognition";
import { DEFAULT_LANGUAGE } from "../utils/interviewLanguages";

const useSpeechRecognition = (
  language = DEFAULT_LANGUAGE,
  { silenceTimeoutMs = 0, onSilence } = {}
) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const recognitionRef = useRef(null);
  const activeRecognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const latestTranscriptRef = useRef("");
  const silenceTimerRef = useRef(null);
  const onSilenceRef = useRef(onSilence);
  const existingTextRef = useRef("");

  useEffect(() => {
    onSilenceRef.current = onSilence;
  }, [onSilence]);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopListening = () => {
    shouldListenRef.current = false;
    clearSilenceTimer();

    const recognition = recognitionRef.current;
    recognitionRef.current = null;

    try {
      recognition?.stop();
    } catch (error) {
      console.warn("Could not stop speech recognition:", error);
    }

    setIsListening(false);
    return latestTranscriptRef.current.trim();
  };

  const resetTranscript = () => {
    clearSilenceTimer();
    activeRecognitionRef.current = null;
    finalTranscriptRef.current = "";
    latestTranscriptRef.current = "";
    existingTextRef.current = "";
    setTranscript("");
  };

  const startListening = (existingText = "") => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in this browser");
      return;
    }

    if (shouldListenRef.current) return;

    clearSilenceTimer();
    finalTranscriptRef.current = "";
    existingTextRef.current = existingText;
    latestTranscriptRef.current = existingText;
    setTranscript(existingText);

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognitionRef.current = recognition;
    activeRecognitionRef.current = recognition;
    shouldListenRef.current = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      if (activeRecognitionRef.current !== recognition) return;

      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const spokenText = result[0].transcript;

        if (result.isFinal) {
          finalTranscriptRef.current += `${spokenText} `;
        } else {
          interimText += spokenText;
        }
      }

      const spokenText =
        `${finalTranscriptRef.current}${interimText}`.trim();

      const completeText = appendTranscript(existingText, spokenText);
      latestTranscriptRef.current = completeText;
      setTranscript(completeText);

      if (silenceTimeoutMs > 0 && spokenText) {
        clearSilenceTimer();

        silenceTimerRef.current = setTimeout(() => {
          if (!shouldListenRef.current) return;

          const answer = latestTranscriptRef.current.trim();
          stopListening();

          if (answer) {
            onSilenceRef.current?.(answer);
          }
        }, silenceTimeoutMs);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      clearSilenceTimer();
      shouldListenRef.current = false;
      setIsListening(false);

      const message = getSpeechErrorMessage(event.error);
      if (message) toast.error(message);
    };

    recognition.onend = () => {
      if (
        shouldListenRef.current &&
        activeRecognitionRef.current === recognition
      ) {
        try {
          recognition.start();
        } catch (error) {
          console.warn("Recognition restart failed:", error);
          shouldListenRef.current = false;
          setIsListening(false);
        }
      } else {
        setIsListening(false);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start recognition:", error);
      shouldListenRef.current = false;
      recognitionRef.current = null;
      activeRecognitionRef.current = null;
      setIsListening(false);
      toast.error("Could not start speech recognition. Check microphone access.");
    }
  };

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      clearSilenceTimer();

      try {
        recognitionRef.current?.abort();
      } catch (error) {
        console.warn("Speech recognition cleanup failed:", error);
      }

      recognitionRef.current = null;
      activeRecognitionRef.current = null;
    };
  }, []);

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
  };
};

export default useSpeechRecognition;

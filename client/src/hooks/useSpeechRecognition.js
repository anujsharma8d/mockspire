import { useRef, useState } from "react";
import { toast } from 'react-toastify';
import { appendTranscript, getSpeechErrorMessage } from "../utils/speechRecognition";
import { DEFAULT_LANGUAGE } from "../utils/interviewLanguages";

/** @param {string} language - BCP-47 tag of the language that is spoken */
const useSpeechRecognition = (language = DEFAULT_LANGUAGE) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");

    const recognitionRef = useRef(null);
    const shouldListenRef = useRef(false);
    const finalTranscriptRef = useRef("");
    // Recognition whose results are still wanted; results can arrive after stop()
    const activeRecognitionRef = useRef(null);

    /** @param {string} existingText - Text to keep in front of the new transcript */
    const startListening = (existingText = "") => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error("Speech recognition is not supported in this browser");
            return;
        }

        if(shouldListenRef.current) return;

        const recognition = new SpeechRecognition();

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = language;

        recognitionRef.current = recognition;
        activeRecognitionRef.current = recognition;
        shouldListenRef.current = true

        finalTranscriptRef.current = ""
        setTranscript("")

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event) => {
            if (activeRecognitionRef.current !== recognition) return;

            let intrimText = "";

            for (let i = event.resultIndex;i < event.results.length;i++){
                const result = event.results[i];
                const text = result[0].transcript

                if(result.isFinal){
                    finalTranscriptRef.current += text + " "
                }
                else{
                    intrimText+=text;
                }
            }

            setTranscript(appendTranscript(existingText, finalTranscriptRef.current+intrimText));
        };

        recognition.onerror = (event) => {
            console.error(
                "Speech recognition error:",
                event.error
            );
            const message = getSpeechErrorMessage(event.error);
            if (message) toast.error(message);
            shouldListenRef.current = false
            setIsListening(false);
        };

        recognition.onend = () => {
            if(shouldListenRef.current){
                try{
                    recognition.start()
                }catch(err){
                    console.warn("Recognition restart failed: ",err)
                }
            }
            else{
                setIsListening(false);
            }
        };
        try {
            recognition.start();
        } catch (err) {
            console.error("Could not start recognition:", err);
            shouldListenRef.current = false;
            recognitionRef.current = null;
            setIsListening(false);
        }

    };

    const stopListening = () => {
        shouldListenRef.current=false
        recognitionRef.current?.stop();
        recognitionRef.current = null;
        setIsListening(false);
        return finalTranscriptRef.current.trim();
    };

    const resetTranscript = () => {
        activeRecognitionRef.current = null;
        finalTranscriptRef.current = "";
        setTranscript("");
    };

    return {
        isListening,
        transcript,
        startListening,
        stopListening,
        resetTranscript
    };
};

export default useSpeechRecognition;
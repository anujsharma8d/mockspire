import { useState, useEffect, useRef } from 'react'
import interviewApi from '../api/interviewapi'
import {submitAnswer} from "../api/answerapi"
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { generateResult } from '../api/resultapi'
import {
  ArrowLeft,
  ArrowRight,
  Mic,
  Send,
  Timer,
} from "lucide-react";
import Logo from '../components/Logo'
import insightApi from '../api/insightapi'
import useSpeechRecognition from "../hooks/useSpeechRecognition";
import useQuestionStream from "../hooks/useQuestionStream";
import Loader from '../components/Loader'
import SEO from '../components/SEO'
import { addLoadedQuestion } from '../utils/interviewNavigation'
import { DEFAULT_LANGUAGE, getLanguageName } from '../utils/interviewLanguages'
import { toast } from 'react-toastify';



const Interview = () => {

  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const isVideoInterview = searchParams.get("mode") === "video";
  const modeLabel = isVideoInterview ? "Video Interview" : "Standard Interview";

  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [seconds, setSeconds] = useState(0)
  const [allAnswers, setAllAnswers] = useState({})
  const [role, setRole] = useState("")
  const [interviewType, setInterviewType] = useState("")
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE)
  const [submitting, setSubmitting] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(1);
  const [appliedTranscript, setAppliedTranscript] = useState("");

  const { displayedText: displayedQuestion, isStreaming, skipStreaming } = useQuestionStream(
    currentQuestion?.question,
    currentQuestion?._id
  );

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition(language, {
    silenceTimeoutMs: isVideoInterview ? 1800 : 0,
    onSilence: async (answer) => {
      if (!answer.trim()) return;

      setCurrentAnswer(answer);

      if (currentQuestionNumber === totalQuestions) {
        await handleSubmit(answer);
      } else {
        const result = await handleNext(answer);

        if (result === "last") {
          await handleSubmit(answer, true);
        }
      }
    },
  });

  const spokenQuestionRef = useRef(null);
  const startListeningRef = useRef(startListening);
  const questionId = currentQuestion?._id;
  const questionText = currentQuestion?.question;

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Speak each question, then begin listening for the candidate.
  useEffect(() => {
    if (!isVideoInterview || !questionId || isStreaming) return;
    if (spokenQuestionRef.current === questionId) return;
    if (!questionText) return;

    const synth = window.speechSynthesis;

    if (!synth || typeof window.SpeechSynthesisUtterance === "undefined") {
      startListeningRef.current("");
      return;
    }

    synth.cancel();
    spokenQuestionRef.current = questionId;

    const utterance = new SpeechSynthesisUtterance(questionText);
    utterance.lang = language;

    utterance.onend = () => {
      if (spokenQuestionRef.current === questionId) {
        startListeningRef.current("");
      }
    };

    utterance.onerror = (event) => {
      console.warn("Question speech error:", event.error);
      if (spokenQuestionRef.current === questionId) {
        startListeningRef.current("");
      }
    };

    synth.speak(utterance);

    return () => {
      utterance.onend = null;
      utterance.onerror = null;
      synth.cancel();
    };
  }, [
    isVideoInterview,
    questionId,
    questionText,
    isStreaming,
    language,
  ]);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const fetchFirstQuestion = async () => {
      try {
        const res = await interviewApi.getFirstQuestion(sessionId);
        setCurrentQuestion(res.data.question)
        setTotalQuestions(res.data.totalQuestions)
        setQuestionHistory([res.data.question])
        setRole(res.data.interviewDetails.role)
        setInterviewType(res.data.interviewDetails.interviewType)
        setLanguage(res.data.interviewDetails.language || DEFAULT_LANGUAGE)
        // No answers exist yet when the first question loads
        setCurrentAnswer("")
      } catch (err) {
        console.log(err);
        toast.error("Failed to load interview question")
      }
    }

    if(sessionId){
      fetchFirstQuestion();
    }
  }, [sessionId])

  const handleNext = async (answerOverride) => {
    if(submitting){
      return 
    }

    try{
      setSubmitting(true)
      stopListening();
      resetTranscript()

      // Submit current answer and get next question
      const res = await submitAnswer({
        interviewId: sessionId,
        questionId: currentQuestion._id,
        answer: answerOverride ?? currentAnswer
      });

      // Save answer to local state
      setAllAnswers(prev => ({
        ...prev,
        [currentQuestion._id]: answerOverride ?? currentAnswer
      }))

      // After going back, the next question is one that is already loaded
      const loadedQuestions = addLoadedQuestion(questionHistory, res.data.nextQuestion)
      const nextQuestion = loadedQuestions[currentQuestionNumber]

      if(!nextQuestion){
        // The server has no more questions, so end here even if fewer were shown than planned
        setTotalQuestions(currentQuestionNumber)
        if (!isVideoInterview) {
          toast.info("This is the last question. Click 'Submit Answer' to finish.")
        }
        return "last"
      }

      // Move to next question
      setQuestionHistory(loadedQuestions)
      setCurrentQuestion(nextQuestion)
      setCurrentQuestionNumber(prev => prev + 1)
      setCurrentAnswer(allAnswers[nextQuestion._id] || "")

    } catch(err){
      console.error("Error submitting answer:", err);
      const errorMsg = err.response?.data?.message || "Failed to save answer. Please try again."; toast.error(errorMsg);
    } finally{
      setSubmitting(false)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionNumber > 1) {
      stopListening();
      resetTranscript()
      
      // Save current answer before going back
      setAllAnswers(prev => ({
        ...prev,
        [currentQuestion._id]: currentAnswer
      }))

      const previousIndex = currentQuestionNumber - 2
      const previousQuestion = questionHistory[previousIndex]
      
      setCurrentQuestion(previousQuestion)
      setCurrentQuestionNumber(prev => prev - 1)
      setCurrentAnswer(allAnswers[previousQuestion._id] || "")
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000);

    return () => clearInterval(interval)

  }, [])

  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`


  const handleSubmit = async (answerOverride, answerAlreadySaved = false) => {
    if(submitting){
      return 
    }

    try{
      setSubmitting(true)
      
      // Save only if handleNext has not already saved this answer.
      if (!answerAlreadySaved) {
        const answerToSubmit =
          typeof answerOverride === "string" ? answerOverride : currentAnswer;

        console.log("Saving final answer...");

        await submitAnswer({
          interviewId: sessionId,
          questionId: currentQuestion._id,
          answer: answerToSubmit
        });
      }
      
      // Update interview duration
      await interviewApi.updateDuration(sessionId, formattedTime);

      console.log("Generating results...");

      // Generate results based on all saved answers (including final)
      await generateResult({
        interviewId: sessionId
      })

      try {
        await insightApi.generateInsight();
      } catch (insightErr) {
        console.warn("Background insight generation warning:", insightErr);
      }

      toast.success("Interview completed successfully!")

      navigate(`/results/${sessionId}`)

    } catch(err){
      console.log("ERROR STATUS:", err.response?.status);
      console.log(
        "ERROR DATA:",
        JSON.stringify(err.response?.data, null, 2)
      );
      console.log("ERROR:", err);
      toast.error("Failed to submit interview")
    }finally{
      setSubmitting(false)
    }
  }

  const handleEndInterview = ()=>{
    const confirmEnd = window.confirm("Are you sure want to end the Interview?")

    if(confirmEnd){
      navigate("/dashboard")
    }
  }

  // Copy each new transcript into the answer while rendering, without an extra effect pass
  if (transcript !== appliedTranscript) {
    setAppliedTranscript(transcript);
    if (transcript) {
      setCurrentAnswer(transcript);
    }
  }

  if (!currentQuestion) {
    return (
      <Loader message="Loading Interview..."/>
    );
  }


  const progress =
    (currentQuestionNumber / totalQuestions) * 100;

  const isLastQuestion =
    currentQuestionNumber === totalQuestions;



  return (
    <>
    <SEO
      title="Mockspire Interview Practice â€“ AI-Powered Mock Interviews"
      description="Practice interview questions with Mockspire and use AI-powered feedback to review your answers and identify areas for improvement."
      noindex
    />
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-zinc-900 text-[#0b1c30] dark:text-zinc-100">

      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 border-b border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 sm:px-6 py-4 shadow-sm">

        <div className="flex items-center gap-2">

          <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#006c49] dark:border-emerald-400">
            <Logo
              size={18}
              className="text-white"
            />
          </div>

          <span className="text-base sm:text-xl font-semibold tracking-tight text-[#051916] dark:text-zinc-100">
            Mockspire
          </span>

        </div>

        <div className="hidden md:block">

          <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#424846] dark:text-zinc-300">
            Live AI Interview â€¢ {role} â€¢ {interviewType} â€¢ {getLanguageName(language)} â€¢ {modeLabel}
          </h2>

        </div>

        <div className="flex justify-center items-center gap-3">

          <button
            onClick={handleEndInterview}
            className="rounded-lg border border-[#ba1a1a] dark:border-red-400 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#ba1a1a] dark:text-red-400 transition-colors hover:bg-[#ffdad6] dark:hover:bg-red-950"
            >
            End Interview
          </button>
          </div>

      </nav>

      <main className="mx-auto flex w-full max-w-[1440px] gap-8 p-6 pt-35 lg:pt-25">


        <section className="flex min-w-0 flex-1 flex-col gap-8">

          <div className="flex min-h-[300px] flex-col gap-6 rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-8 shadow-sm">

            <div className="flex items-start justify-between">

              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#424846] dark:text-zinc-300">
                Current Question
              </h2>

              {isStreaming && (
                <span className="text-[11px] font-medium text-[#006c49] dark:text-emerald-400 animate-pulse">
                  Streaming question...
                </span>
              )}

            </div>

            <div 
              className="flex flex-1 items-center cursor-pointer select-text"
              onClick={skipStreaming}
              title={isStreaming ? "Click to reveal full question" : ""}
            >

              <p lang={language} className="text-lg font-medium leading-7 text-[#051916] dark:text-zinc-100">
                {displayedQuestion}
                {isStreaming && (
                  <span className="inline-block w-1.5 h-5 ml-1 bg-[#006c49] dark:bg-emerald-400 animate-pulse align-middle" />
                )}
              </p>

            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#c2c8c5] dark:border-zinc-600 pt-6">

              <button
                onClick={handlePrevious}
                disabled={currentQuestionNumber === 1}
                className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-[#424846] dark:text-zinc-300 transition-colors hover:bg-[#eff4ff] dark:hover:bg-zinc-700 hover:text-[#051916] dark:hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={16} />

                Previous
              </button>

              {!isVideoInterview && !isLastQuestion && (
                <button
                onClick={handleNext}
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-[#006c49] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4edea3] hover:text-[#051916] dark:hover:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? "Loading Question..." : "Next Question"}

                  <ArrowRight size={16} />
                </button>
              )}

            </div>

          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-8 shadow-sm">

            {!isVideoInterview ? (
              <>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#424846] dark:text-zinc-300">
                  Your Answer
                </label>

                <textarea
                  lang={language}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  readOnly={isListening}
                  placeholder="Type your detailed response here..."
                  className="h-32 w-full resize-none rounded-lg border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-4 text-base text-[#051916] dark:text-zinc-100 outline-none transition-all placeholder:text-[#727876] dark:placeholder:text-zinc-400 focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
                />

                <button
                  type="button"
                  onClick={() => isListening ? stopListening() : startListening(currentAnswer)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                    isListening ? "bg-[#ba1a1a] text-white" : "bg-[#006c49] text-white"
                  }`}
                >
                  <Mic size={16} />
                  {isListening ? "Stop" : "Speak"}
                </button>
              </>
            ) : (
              <div className="rounded-lg border border-[#c2c8c5] dark:border-zinc-600 bg-[#f8f9ff] dark:bg-zinc-900 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Mic size={18} className={isListening ? "text-red-500" : "text-[#006c49]"} />
                  {isListening ? "Listening to your answer..." : submitting ? "Processing your answer..." : "Preparing interview..."}
                </div>
                <p className="mt-2 text-sm text-[#424846] dark:text-zinc-300">
                  Speak naturally. Your answer will be submitted automatically after you finish speaking.
                </p>
                {currentAnswer && (
                  <p className="mt-3 text-sm text-[#424846] dark:text-zinc-300">
                    {currentAnswer}
                  </p>
                )}
              </div>
            )}
            <div className="flex justify-end">

              {!isVideoInterview && isLastQuestion && (
                <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-[#006c49] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4edea3] hover:text-[#051916] dark:hover:text-zinc-900"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Answer
                      <Send size={16} />
                    </>
                  )}

                </button>
              )}

              {!isVideoInterview && !isLastQuestion && (
                <button
                  onClick={handleNext}
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-lg bg-[#006c49] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4edea3] hover:text-[#051916] dark:hover:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? "Loading Question..." : "Save & Continue"}

                  <ArrowRight size={16} />
                </button>
              )}

            </div>

          </div>

        </section>

        <div className='lg:hidden flex fixed z-20 top-20 left-0 right-0 justify-between items-center border-b border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 px-5 py-3'>
          <div className='flex flex-col justify-center items-center'>

          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#006c49] dark:text-emerald-400">
                Question {currentQuestionNumber} of{" "}
                {totalQuestions}
          </span>
           <div className="h-1 w-full overflow-hidden rounded-full bg-[#eff4ff] dark:bg-zinc-700">

                <div
                  className="h-full rounded-full bg-[#006c49] transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                  }}
                  />

              </div>
                  </div>
          <div className="mt-2 flex items-center justify-between">

              <span className="rounded-full border border-[#fecaca] dark:border-red-800 bg-[#fef2f2] dark:bg-red-950 px-3 py-1 text-[9px] lg:text-[11px] font-semibold uppercase tracking-wide text-[#991b1b] dark:text-red-300">
                {currentQuestion.difficulty}
              </span>

            </div>

            <div className="flex items-center gap-2 text-xs lg:text-2xl font-medium text-[#051916] dark:text-zinc-100">

              <Timer
                size={24}
                className="text-[#006c49] dark:text-emerald-400"
              />

              <span>
                {formattedTime}
              </span>
            </div>

        </div>

        <aside className="hidden w-72 shrink-0 flex-col gap-6 lg:flex">

          <div className="flex flex-col gap-4 rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-6 shadow-sm">

            <div className="flex flex-col gap-2">

              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#006c49] dark:text-emerald-400">
                Question {currentQuestionNumber} of{" "}
                {totalQuestions}
              </span>

              <div className="h-1 w-full overflow-hidden rounded-full bg-[#eff4ff] dark:bg-zinc-700">

                <div
                  className="h-full rounded-full bg-[#006c49] transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                  }}
                  />

              </div>


            </div>

            <div className="mt-2 flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-[#424846] dark:text-zinc-300">
                Difficulty
              </span>

              <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                currentQuestion.difficulty === "Easy" ? "border-[#bbf7d0] dark:border-emerald-800 bg-[#f0fdf4] dark:bg-emerald-950 text-[#166534] dark:text-emerald-300"
                :currentQuestion.difficulty === "Medium" ? "border-[#fde68a] dark:border-amber-800 bg-[#fffbeb] dark:bg-amber-950 text-[#cd5910] dark:text-amber-300"
                : "border-[#fecaca] dark:border-red-800 bg-[#fef2f2] dark:bg-red-950 text-[#991b1b] dark:text-red-300"
              }`}>
                {currentQuestion.difficulty}
              </span>

            </div>

          </div>

          {/* ================= TIMER ================= */}

          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-6 shadow-sm">

            <span className="text-xs font-semibold uppercase tracking-wider text-[#424846] dark:text-zinc-300">
              Time Elapsed
            </span>

            <div className="flex items-center gap-2 text-2xl font-medium text-[#051916] dark:text-zinc-100">

              <Timer
                size={24}
                className="text-[#006c49] dark:text-emerald-400"
              />

              <span>
                {formattedTime}
              </span>

            </div>

          </div>

        </aside>

      </main>

    </div>
    </>
  );
};

export default Interview

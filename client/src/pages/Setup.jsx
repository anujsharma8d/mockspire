import { useState } from "react";
import { startInterview } from "../utils/startInterview";
import { Link, useNavigate } from "react-router-dom";
import MobileBottomNav from "../components/MobileBottomNav";

import {
  Code,
  TrendingUp,
  Clock3,
  ArrowRight,
  CheckCircle,
  FileText,
  Monitor,
  Server,
  Layers,
  Brain,
  Video,
  MessageSquare,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import SEO from "../components/SEO";
import InterviewTypeSelector from "../components/setup/InterviewTypeSelector";
import LanguageSelector from "../components/setup/LanguageSelector";
import QuestionCountSelector from "../components/setup/QuestionCountSelector";
import { DEFAULT_LANGUAGE } from "../utils/interviewLanguages";
import { toast } from 'react-toastify';


const Setup = () => {
  const navigate = useNavigate();
  const [loading,setLoading]=useState(false)

  const [setup, setSetup] = useState({
    mode: "standard",
    interviewType: "",
    role: "",
    difficulty: "",
    questionCount: "",
    language: DEFAULT_LANGUAGE,
  });

  const selectOption = (name, value) => {
    setSetup((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const startInterviewHandler = async () => {
    if (
      !setup.difficulty ||
      !setup.interviewType ||
      !setup.role ||
      !setup.questionCount
    ) {
      toast.error("Please select all options");
      return;
    }

    try {
      setLoading(true)
      console.log("Sending setup:", setup);

      const sessionId = await startInterview(setup);

      if (sessionId) {
        navigate(setup.mode === "video" ? `/video-interview/${sessionId}` : `/interview/${sessionId}`);
      }
    } finally{
      setLoading(false)
    }
  };

  const roles = [
  {
    id: "Software Engineer",
    title: "Software Engineer",
    description: "Build and maintain scalable software applications.",
    icon: Code,
  },
  {
    id: "Frontend Developer",
    title: "Frontend Developer",
    description: "Build responsive and interactive user interfaces.",
    icon: Monitor,
  },
  {
    id: "Backend Developer",
    title: "Backend Developer",
    description: "Design APIs, services, and scalable backend systems.",
    icon: Server,
  },
  {
    id: "Full Stack Developer",
    title: "Full Stack Developer",
    description: "Work across frontend, backend, and application architecture.",
    icon: Layers,
  },
  {
    id: "Data Scientist",
    title: "Data Scientist",
    description: "Analyze data and build machine learning solutions.",
    icon: Brain,
  },
];

  const difficulties = ["Easy", "Medium", "Hard"];

  return (
    <>
    <SEO
  title="Set Up Your Mock Interview – Mockspire"
  description="Configure your Mockspire interview practice session and prepare for an AI-powered mock interview."
  noindex
/>
    <div className="flex min-h-screen bg-[#f8f9ff] dark:bg-zinc-900 text-[#0b1c30] dark:text-zinc-100">

      <Sidebar />
      <MobileBottomNav/>

      {/* Main */}
      <main className="flex min-h-screen flex-1 flex-col lg:ml-(--sidebar-width) lg:transition-[margin] lg:duration-300 motion-reduce:transition-none">

        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-[#c2c8c5]/50 dark:border-zinc-600/50 bg-[#f8f9ff]/90 dark:bg-zinc-900/90 px-4 py-6 backdrop-blur-md lg:px-16">

          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#006c49] dark:text-emerald-400">
            New Session Setup
          </p>

          <h1 className="text-2xl font-semibold text-[#0b1c30] dark:text-zinc-100 lg:text-3xl">
            Configure Interview
          </h1>

        </div>

        {/* Content */}
        <div className="mx-auto w-full max-w-[1120px] px-4 py-8 pb-64 lg:pb-32 lg:px-16">

          {/* ================= RESUME ALTERNATIVE ================= */}

          <div className="mb-8 flex flex-col gap-3 rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 sm:items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eff4ff] dark:bg-zinc-700 text-[#006c49] dark:text-emerald-400">
                <FileText size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0b1c30] dark:text-zinc-100">
                  Want questions tailored to your background?
                </p>
                <p className="text-xs text-[#424846] dark:text-zinc-300">
                  Upload your PDF resume instead of choosing role and difficulty manually.
                </p>
              </div>
            </div>

            <Link
              to="/setup/resume"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 px-4 py-2 text-sm font-semibold text-[#006c49] dark:text-emerald-400 transition-colors hover:bg-[#006c49] hover:text-white dark:hover:bg-emerald-500 dark:hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c49] dark:focus-visible:outline-emerald-400"
            >
              Use my resume instead
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {/* ================= INTERVIEW MODE ================= */}

          <section className="mb-8">
            <div className="mb-2 flex items-center gap-2">
              <Video
                size={20}
                className="text-[#424846] dark:text-zinc-300"
              />
              <h2 className="text-xl font-semibold">Interview Mode</h2>
            </div>

            <p className="mb-5 text-sm text-[#424846] dark:text-zinc-300">
              Choose how you want to practice. Your configuration below applies to both modes.
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                {
                  id: "standard",
                  title: "Standard Interview",
                  description: "Answer questions in the classic text and voice flow.",
                  icon: MessageSquare,
                },
                {
                  id: "video",
                  title: "Video Interview",
                  description: "Practice in a video-style session, like a real remote interview.",
                  icon: Video,
                },
              ].map((item) => {
                const Icon = item.icon;
                const selected = setup.mode === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectOption("mode", item.id)}
                    className={`relative rounded-xl border p-5 text-left transition-all duration-200 ${
                      selected
                        ? "border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
                        : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:shadow-sm"
                    }`}
                  >
                    <div
                      className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${
                        selected
                          ? "border-2 border-[#006c49] dark:border-emerald-400 text-[#006c49] dark:text-emerald-400"
                          : "bg-[#eff4ff] dark:bg-zinc-700 text-[#424846] dark:text-zinc-300"
                      }`}
                    >
                      <Icon size={22} />
                    </div>

                    <h3 className="mb-1 text-base font-semibold text-[#0b1c30] dark:text-zinc-100">
                      {item.title}
                    </h3>

                    <p className="text-sm leading-5 text-[#424846] dark:text-zinc-300">
                      {item.description}
                    </p>

                    {selected && (
                      <CheckCircle
                        size={20}
                        fill="#006c49"
                        className="absolute right-4 top-4 text-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

          {/* ================= INTERVIEW TYPE ================= */}

          <InterviewTypeSelector
            value={setup.interviewType}
            onChange={(value) => selectOption("interviewType", value)}
          />

          <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

          {/* ================= ROLE ================= */}

          <section className="mb-8">

  <div className="mb-2 flex items-center gap-2">
    <TrendingUp
      size={20}
      className="text-[#424846] dark:text-zinc-300"
      />

    <h2 className="text-xl font-semibold">
      Target Role
    </h2>
  </div>

  <p className="mb-5 text-sm text-[#424846] dark:text-zinc-300">
    Select the position you are preparing for.
  </p>

  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

    {roles.map((item) => {
      const Icon = item.icon;
      const selected = setup.role === item.id;
      
      return (
        <button
        key={item.id}
        type="button"
        onClick={() => selectOption("role", item.id)}
        className={`relative rounded-xl border p-5 text-left transition-all duration-200 ${
          selected
          ? "border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
          : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:shadow-sm"
        }`}
        >

          {/* Icon */}
          <div
            className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${
              selected
              ? "border-2 border-[#006c49] dark:border-emerald-400 text-[#006c49] dark:text-emerald-400"
              : "bg-[#eff4ff] dark:bg-zinc-700 text-[#424846] dark:text-zinc-300"
            }`}
            >
            <Icon size={22} />
          </div>

          {/* Title */}
          <h3 className="mb-1 text-base font-semibold text-[#0b1c30] dark:text-zinc-100">
            {item.title}
          </h3>

          {/* Description */}
          <p className="text-sm leading-5 text-[#424846] dark:text-zinc-300">
            {item.description}
          </p>

          {/* Selected */}
          {selected && (
            <CheckCircle
            size={20}
            fill="#006c49"
            className="absolute right-4 top-4 text-white"
            />
          )}

        </button>
      );
    })}

  </div>

</section>

          <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

          {/* ================= DIFFICULTY + QUESTIONS ================= */}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

            {/* Difficulty */}

            <section>

              <div className="mb-2 flex items-center gap-2">

                <TrendingUp
                  size={20}
                  className="text-[#424846] dark:text-zinc-300"
                  />

                <h2 className="text-xl font-semibold">
                  Difficulty
                </h2>

              </div>

              <p className="mb-4 text-sm text-[#424846] dark:text-zinc-300">
                Set the difficulty level.
              </p>

              <div className="flex flex-wrap gap-2">

                {difficulties.map((level) => {
                  
                  const selected =
                  setup.difficulty === level;
                  
                  return (
                    <button
                    key={level}
                    type="button"
                    onClick={() =>
                      selectOption("difficulty", level)
                    }
                    className={`rounded-full border px-5 py-2 text-sm font-medium transition-all ${
                      selected
                      ? "border-[#051916] bg-[#051916] text-white dark:border-emerald-400 dark:bg-emerald-800"
                      : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 text-[#424846] dark:text-zinc-300 hover:bg-[#eff4ff] dark:hover:bg-zinc-700"
                    }`}
                    >
                      {level}
                    </button>
                  );
                })}

              </div>

            </section>

            {/* Question Count */}

            <QuestionCountSelector
              value={setup.questionCount}
              onChange={(value) => selectOption("questionCount", value)}
            />

          </div>

          <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

          {/* ================= LANGUAGE ================= */}

          <LanguageSelector
            value={setup.language}
            onChange={(value) => selectOption("language", value)}
          />

        </div>

        {/* ================= FOOTER ================= */}

        <div className="fixed bottom-20 lg:bottom-0 left-0 right-0 z-20 border-t border-[#c2c8c5] dark:border-zinc-600 bg-[#f8f9ff]/95 dark:bg-zinc-900/95 px-4 py-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)] backdrop-blur-md lg:left-(--sidebar-width) lg:transition-[left] lg:duration-300 motion-reduce:transition-none lg:px-16">

          <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3">

            {/* Duration */}

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6cf8bb]/30">

                <Clock3
                  size={20}
                  className="text-[#006c49] dark:text-emerald-400"
                  />

              </div>

              <div>

                <p className="text-sm text-[#424846] dark:text-zinc-300">
                  Estimated Duration
                </p>

                <p className="text-lg font-semibold">
                  {
                    setup.difficulty==="Easy"? (setup.questionCount===5 ? "~10min": setup.questionCount===10? "~20min":"~30min") 
                    : setup.difficulty==="Medium"? (setup.questionCount===5 ? "~15min": setup.questionCount===10? "~30min":"~45min")
                    :  (setup.questionCount===5 ? "~20min": setup.questionCount===10? "~40min":"~60min")
                  }
                </p>

              </div>

            </div>

            {/* Start */}

            <button
              onClick={startInterviewHandler}
              disabled={loading}
              className="flex items-center justify-center gap-3 rounded-lg bg-[#051916] dark:bg-emerald-800 px-5 sm:px-8 lg:px-12 py-3 font-semibold text-white shadow-md transition-all hover:bg-[#0b1c30] active:scale-95"
              >
              {loading? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Starting Interview...
                </>
              ):(
                <>
                Start Interview
                <ArrowRight size={18} />
                </>
              )
            }
            </button>

          </div>

        </div>

      </main>
    </div>
            </>
  );
};

export default Setup;
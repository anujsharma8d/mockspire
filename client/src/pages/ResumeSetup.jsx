import { useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock3,
  FileText,
  MessageSquare,
  RefreshCw,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { toast } from "react-toastify";
import interviewApi from "../api/interviewapi";
import { parseResume } from "../api/resumeapi";
import MobileBottomNav from "../components/MobileBottomNav";
import SEO from "../components/SEO";
import Sidebar from "../components/Sidebar";
import InterviewTypeSelector from "../components/setup/InterviewTypeSelector";
import LanguageSelector from "../components/setup/LanguageSelector";
import QuestionCountSelector from "../components/setup/QuestionCountSelector";
import { DEFAULT_LANGUAGE } from "../utils/interviewLanguages";
import {
  formatFileSize,
  validateResumeFiles,
} from "../utils/resumeFileValidation";
import { submitResumeInterviewSetup } from "../utils/resumeSubmission";

const ResumeSetup = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const submittingRef = useRef(false);
  const uploadHeadingId = useId();
  const uploadHintId = useId();
  const uploadErrorId = useId();

  const [resumeFile, setResumeFile] = useState(null);
  const [parsedResume, setParsedResume] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [interviewType, setInterviewType] = useState("");
  const [mode, setMode] = useState("standard");
  const [questionCount, setQuestionCount] = useState("");
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [submittingStep, setSubmittingStep] = useState("");

  const isSubmitting = Boolean(submittingStep);

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectedFiles = (files) => {
    if (isSubmitting) {
      return;
    }

    setParsedResume(null);
    const result = validateResumeFiles(files);

    if (!result.valid) {
      setResumeFile(null);
      setUploadError(result.error);
      toast.error(result.error);
      resetFileInput();
      return;
    }

    setResumeFile(result.file);
    setUploadError("");
    resetFileInput();
  };

  const handleFileInputChange = (event) => {
    if (isSubmitting) {
      return;
    }

    const files = event.target.files;
    if (!files || files.length === 0) {
      return;
    }
    handleSelectedFiles(files);
  };

  const handleRemoveFile = () => {
    if (isSubmitting) {
      return;
    }

    setResumeFile(null);
    setParsedResume(null);
    setUploadError("");
    setIsDragging(false);
    resetFileInput();
  };

  const openFilePicker = () => {
    if (isSubmitting) {
      return;
    }

    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isSubmitting) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isSubmitting && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (
      !(event.relatedTarget instanceof Node) ||
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isSubmitting) {
      return;
    }
    handleSelectedFiles(event.dataTransfer?.files);
  };

  const handleInterviewTypeChange = (value) => {
    if (isSubmitting) {
      return;
    }
    setInterviewType(value);
    if (uploadError) {
      setUploadError("");
    }
  };
  const handleModeChange = (value) => {
    if (isSubmitting) {
      return;
    }
    setMode(value);
    if (uploadError) {
      setUploadError("");
    }
  };

  const handleQuestionCountChange = (value) => {
    if (isSubmitting) {
      return;
    }
    setQuestionCount(value);
    if (uploadError) {
      setUploadError("");
    }
  };

  const canStart = Boolean(resumeFile) && !isSubmitting;

  const handleStartInterview = async () => {
    if (!canStart || isSubmitting || submittingRef.current) {
      return;
    }

    if (!interviewType || !questionCount) {
      const message = "Please select an interview type and number of questions.";
      setUploadError(message);
      toast.error(message);
      return;
    }

    submittingRef.current = true;
    setUploadError("");

    try {
      await submitResumeInterviewSetup({
        file: resumeFile,
        cachedParsedResume: parsedResume,
        mode,
        interviewType,
        questionCount,
        language,
        parseResumeFn: parseResume,
        startInterviewFn: interviewApi.startInterview,
        onParsedResume: setParsedResume,
        onStepChange: setSubmittingStep,
        onError: (message, meta) => {
          if (!meta?.isAuthExpired) {
            setUploadError(message);
          }
          toast.error(message);
        },
        onSuccessToast: (message) => toast.success(message),
        clearAuthToken: () => localStorage.removeItem("token"),
        navigate,
      });
    } finally {
      submittingRef.current = false;
    }
  };

  const estimatedDuration =
    questionCount === 5
      ? "~15min"
      : questionCount === 10
        ? "~30min"
        : questionCount === 15
          ? "~45min"
          : "Select questions";

  const describedBy = uploadError
    ? `${uploadHintId} ${uploadErrorId}`
    : uploadHintId;

  return (
    <>
      <SEO
        title="Resume-Based Interview Setup – Mockspire"
        description="Upload your PDF resume and configure your Mockspire AI-powered mock interview session."
        noindex
      />

      <div className="flex min-h-screen bg-[#f8f9ff] dark:bg-zinc-900 text-[#0b1c30] dark:text-zinc-100">
        <Sidebar />
        <MobileBottomNav />

        {/* Main */}
        <main className="flex min-h-screen flex-1 flex-col lg:ml-(--sidebar-width) lg:transition-[margin] lg:duration-300 motion-reduce:transition-none">
          {/* Header */}
          <div className="sticky top-0 z-10 border-b border-[#c2c8c5]/50 dark:border-zinc-600/50 bg-[#f8f9ff]/90 dark:bg-zinc-900/90 px-4 py-6 backdrop-blur-md lg:px-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#006c49] dark:text-emerald-400">
                  New Session Setup
                </p>

                <h1 className="text-2xl font-semibold text-[#0b1c30] dark:text-zinc-100 lg:text-3xl">
                  Resume-Based Interview
                </h1>
              </div>

              {isSubmitting ? (
                <span
                  role="link"
                  aria-disabled="true"
                  className="inline-flex w-fit cursor-not-allowed items-center gap-2 rounded-lg border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-semibold text-[#424846] dark:text-zinc-200 opacity-50"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to manual setup
                </span>
              ) : (
                <Link
                  to="/setup"
                  className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-semibold text-[#424846] dark:text-zinc-200 transition-colors hover:bg-[#eff4ff] dark:hover:bg-zinc-700 hover:text-[#0b1c30] dark:hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c49] dark:focus-visible:outline-emerald-400"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to manual setup
                </Link>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="mx-auto w-full max-w-[1120px] px-4 py-8 pb-64 lg:pb-32 lg:px-16">
            {/* ================= RESUME UPLOAD ================= */}
            <section className="mb-8" aria-labelledby={uploadHeadingId}>
              <div className="mb-2 flex items-center gap-2">
                <FileText
                  size={20}
                  className="text-[#424846] dark:text-zinc-300"
                  aria-hidden="true"
                />

                <h2 id={uploadHeadingId} className="text-xl font-semibold">
                  Upload Resume
                </h2>
              </div>

              <p
                id={uploadHintId}
                className="mb-5 text-sm text-[#424846] dark:text-zinc-300"
              >
                Upload one PDF resume (maximum 2 MB, 10 pages or fewer). Only
                PDF files are accepted.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                disabled={isSubmitting}
                tabIndex={-1}
                onChange={handleFileInputChange}
                aria-label="Upload PDF resume"
                aria-describedby={describedBy}
                className="sr-only"
              />

              {!resumeFile ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={openFilePicker}
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  aria-describedby={describedBy}
                  className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c49] dark:focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isDragging
                      ? "border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
                      : uploadError
                        ? "border-[#ba1a1a] dark:border-red-400 bg-[#fef2f2]/60 dark:bg-red-950/20 hover:bg-[#fef2f2] dark:hover:bg-red-950/30"
                        : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:border-[#006c49] dark:hover:border-emerald-400 hover:bg-[#eff4ff]/50 dark:hover:bg-zinc-700/50"
                  }`}
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                      isDragging
                        ? "border-2 border-[#006c49] dark:border-emerald-400 text-[#006c49] dark:text-emerald-400"
                        : "bg-[#eff4ff] dark:bg-zinc-700 text-[#006c49] dark:text-emerald-400"
                    }`}
                  >
                    <Upload size={22} aria-hidden="true" />
                  </div>

                  <p className="mb-1 text-base font-semibold text-[#0b1c30] dark:text-zinc-100">
                    {isDragging
                      ? "Drop your PDF resume here"
                      : "Drag and drop your resume here, or click to browse"}
                  </p>

                  <p className="text-sm text-[#424846] dark:text-zinc-300">
                    PDF only • Max size 2 MB • 10 pages or fewer
                  </p>
                </button>
              ) : (
                <div
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`rounded-xl border p-5 transition-all duration-200 ${
                    isDragging
                      ? "border-2 border-dashed border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
                      : "border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#006c49] dark:border-emerald-400 bg-white dark:bg-zinc-800 text-[#006c49] dark:text-emerald-400">
                        <FileText size={22} aria-hidden="true" />
                      </div>

                      <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#006c49]/10 dark:bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-[#006c49] dark:text-emerald-400">
                            <CheckCircle size={14} aria-hidden="true" />
                            PDF Selected
                          </span>
                        </div>

                        <p className="break-all text-base font-semibold text-[#0b1c30] dark:text-zinc-100">
                          {resumeFile.name}
                        </p>

                        <p className="text-sm text-[#424846] dark:text-zinc-300">
                          {formatFileSize(resumeFile.size)} • Drop a new PDF
                          here to replace
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={openFilePicker}
                        aria-label={`Replace ${resumeFile.name}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#c2c8c5] dark:border-zinc-500 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-semibold text-[#0b1c30] dark:text-zinc-100 transition-colors hover:bg-[#f8f9ff] dark:hover:bg-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c49] dark:focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw size={16} aria-hidden="true" />
                        Replace
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleRemoveFile}
                        aria-label={`Remove ${resumeFile.name}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ba1a1a] dark:border-red-400 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-semibold text-[#ba1a1a] dark:text-red-400 transition-colors hover:bg-[#ffdad6] dark:hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba1a1a] dark:focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {uploadError && (
                <div
                  id={uploadErrorId}
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-[#fecaca] dark:border-red-800 bg-[#fef2f2] dark:bg-red-950/60 px-4 py-3 text-sm font-medium text-[#991b1b] dark:text-red-300"
                >
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{uploadError}</span>
                </div>
              )}
            </section>

            <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

            {/* ================= INTERVIEW MODE ================= */}
            <section className="mb-8">
              <div className="mb-2 flex items-center gap-2">
                <Video
                  size={20}
                  className="text-[#424846] dark:text-zinc-300"
                  aria-hidden="true"
                />
                <h2 className="text-xl font-semibold">Interview Mode</h2>
              </div>

              <p className="mb-5 text-sm text-[#424846] dark:text-zinc-300">
                Choose how you want to practice. Your configuration below
                applies to both modes.
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[
                  {
                    id: "standard",
                    title: "Standard Interview",
                    description:
                      "Answer questions in the classic text and voice flow.",
                    icon: MessageSquare,
                  },
                  {
                    id: "video",
                    title: "Video Interview",
                    description:
                      "Practice in a video-style session, like a real remote interview.",
                    icon: Video,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const selected = mode === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isSubmitting}
                      aria-pressed={selected}
                      onClick={() => handleModeChange(item.id)}
                      className={`relative rounded-xl border p-5 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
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
                        <Icon size={22} aria-hidden="true" />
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
                          aria-hidden="true"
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
              value={interviewType}
              onChange={handleInterviewTypeChange}
              disabled={isSubmitting}
            />

            <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

            {/* ================= QUESTIONS ================= */}
            <QuestionCountSelector
              value={questionCount}
              onChange={handleQuestionCountChange}
              disabled={isSubmitting}
            />

            <div className="my-8 h-px bg-[#c2c8c5]/40 dark:bg-zinc-600/40" />

            {/* ================= LANGUAGE ================= */}
            <LanguageSelector
              value={language}
              onChange={setLanguage}
              disabled={isSubmitting}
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
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <p className="text-sm text-[#424846] dark:text-zinc-300">
                    Estimated Duration
                  </p>

                  <p className="text-lg font-semibold">{estimatedDuration}</p>
                </div>
              </div>

              {/* Start */}
              <button
                type="button"
                onClick={handleStartInterview}
                disabled={!canStart}
                className={`flex items-center justify-center gap-3 rounded-lg bg-[#051916] dark:bg-emerald-800 px-5 sm:px-8 lg:px-12 py-3 font-semibold text-white shadow-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c49] dark:focus-visible:outline-emerald-400 ${
                  canStart
                    ? "cursor-pointer hover:bg-[#0b1c30] dark:hover:bg-emerald-700 active:scale-95"
                    : "cursor-not-allowed opacity-50"
                }`}
              >
                {submittingStep === "parsing" ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                      aria-hidden="true"
                    />
                    Parsing Resume...
                  </>
                ) : submittingStep === "starting" ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                      aria-hidden="true"
                    />
                    Starting Interview...
                  </>
                ) : (
                  <>
                    Start Interview
                    <ArrowRight size={18} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default ResumeSetup;

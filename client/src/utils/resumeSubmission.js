const SUFFICIENT_RESUME_KEYS = [
  "skills",
  "experience",
  "projects",
  "education",
];

/**
 * Mirrors the backend resume-context requirement: certifications alone are
 * insufficient because InterviewController requires skills, experience,
 * projects, or education when role and difficulty are omitted.
 */
export function hasSufficientParsedResume(parsedResume) {
  if (!parsedResume || typeof parsedResume !== "object") {
    return false;
  }

  return SUFFICIENT_RESUME_KEYS.some(
    (key) => Array.isArray(parsedResume[key]) && parsedResume[key].length > 0
  );
}

/**
 * Executes the two-step resume interview submission flow:
 * parse PDF -> validate extracted sections -> start interview -> navigate.
 */
export async function submitResumeInterviewSetup({
  file,
  cachedParsedResume = null,
  mode = "standard",
  interviewType,
  questionCount,
  language,
  parseResumeFn,
  startInterviewFn,
  onParsedResume,
  onStepChange,
  onError,
  onSuccessToast,
  clearAuthToken,
  navigate,
}) {
  let stage = "parsing";

  const handleAuthExpired = () => {
    clearAuthToken();
    onError?.("Session expired. Please log in again.", { isAuthExpired: true });
    navigate("/login", { replace: true });
  };

  try {
    let parsedResume = cachedParsedResume;

    if (!parsedResume) {
      onStepChange?.("parsing");
      parsedResume = await parseResumeFn(file);

      if (!hasSufficientParsedResume(parsedResume)) {
        onError?.(
          "Could not extract enough details from this resume (skills, experience, projects, or education are required). Please try another PDF."
        );
        return { ok: false };
      }

      onParsedResume?.(parsedResume);
    }

    stage = "starting";
    onStepChange?.("starting");

    const response = await startInterviewFn({
      mode,
      interviewType,
      questionCount,
      language,
      resumeData: parsedResume,
    });

    const sessionId = response?.data?.sessionId;
    if (!sessionId) {
      onError?.("Failed to start interview session. Please try again.");
      return { ok: false };
    }

    onSuccessToast?.("Interview session started!");
    navigate(mode === "video" ? `/video-interview/${sessionId}` : `/interview/${sessionId}`);
    return { ok: true, sessionId };
  } catch (err) {
    if (err?.response?.status === 401) {
      handleAuthExpired();
      return { ok: false, authExpired: true };
    }

    const fallbackMessage =
      stage === "parsing"
        ? "Could not parse the resume. Please verify the PDF and try again."
        : "Failed to start the interview. Please try again.";

    const message = err?.response?.data?.message || fallbackMessage;
    onError?.(message);
    return { ok: false };
  } finally {
    onStepChange?.("");
  }
}

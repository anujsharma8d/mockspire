import { toast } from "react-toastify";
import interviewApi from "../api/interviewapi";

const FALLBACK_MESSAGE = "Failed to start interview. Please try again.";

/**
 * Creates an interview session and returns its ID.
 * Shows an error toast and returns null when the session cannot be created.
 */
export async function startInterview(setup) {
  try {
    const response = await interviewApi.startInterview(setup);
    const sessionId = response?.data?.sessionId;

    if (!sessionId) {
      toast.error(FALLBACK_MESSAGE);
      return null;
    }

    return sessionId;
  } catch (err) {
    console.error("Failed to start interview:", err);
    toast.error(err.response?.data?.message || FALLBACK_MESSAGE);
    return null;
  }
}

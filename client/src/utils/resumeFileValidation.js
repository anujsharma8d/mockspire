export const MAX_RESUME_FILE_SIZE_BYTES = 2097152;

/**
 * Validates a single candidate resume file for PDF format and 2 MB size limit.
 */
export function validateResumeFile(file) {
  if (!file || typeof file !== "object") {
    return {
      valid: false,
      error: "Please select a valid PDF file.",
    };
  }

  const fileName = typeof file.name === "string" ? file.name.trim() : "";
  if (!fileName) {
    return {
      valid: false,
      error: "Invalid file information. Please select a valid PDF file.",
    };
  }

  const hasPdfExtension =
    fileName.length > 4 && fileName.toLowerCase().endsWith(".pdf");
  if (typeof file.type !== "string") {
    return {
      valid: false,
      error: "Invalid file information. Please select a valid PDF file.",
    };
  }

  const mimeType = file.type.trim().toLowerCase();
  const hasAllowedMimeType =
    mimeType === "" || mimeType === "application/pdf";

  if (!hasPdfExtension || !hasAllowedMimeType) {
    return {
      valid: false,
      error: "Only PDF files (.pdf) are accepted.",
    };
  }

  if (
    typeof file.size !== "number" ||
    !Number.isFinite(file.size) ||
    file.size <= 0
  ) {
    return {
      valid: false,
      error:
        "The selected file appears to be empty or unreadable. Please choose a valid PDF.",
    };
  }

  if (file.size > MAX_RESUME_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "File size exceeds the 2 MB limit. Please upload a smaller PDF.",
    };
  }

  return {
    valid: true,
    error: "",
  };
}

/**
 * Validates a FileList or array of files, enforcing single-PDF upload rules.
 */
export function validateResumeFiles(files) {
  if (!files || typeof files.length !== "number" || files.length === 0) {
    return {
      valid: false,
      file: null,
      error: "Please select a PDF file.",
    };
  }

  if (files.length > 1) {
    return {
      valid: false,
      file: null,
      error: "Please upload only one PDF file at a time.",
    };
  }

  const candidate = files[0];
  const result = validateResumeFile(candidate);

  if (!result.valid) {
    return {
      valid: false,
      file: null,
      error: result.error,
    };
  }

  return {
    valid: true,
    file: candidate,
    error: "",
  };
}

/**
 * Formats byte counts into a concise human-readable label.
 */
export function formatFileSize(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

import { describe, expect, it } from "vitest";
import {
  MAX_RESUME_FILE_SIZE_BYTES,
  formatFileSize,
  validateResumeFile,
  validateResumeFiles,
} from "./resumeFileValidation";

describe("validateResumeFile", () => {
  it("accepts a valid PDF file below and at the exact 2 MB (2,097,152-byte) limit", () => {
    expect(MAX_RESUME_FILE_SIZE_BYTES).toBe(2097152);

    const belowLimitFile = {
      name: "Candidate_Resume_Small.pdf",
      type: "application/pdf",
      size: 1024 * 1024,
    };
    expect(validateResumeFile(belowLimitFile)).toEqual({
      valid: true,
      error: "",
    });

    const exactLimitFile = {
      name: "Candidate_Resume.pdf",
      type: "application/pdf",
      size: 2097152,
    };
    expect(validateResumeFile(exactLimitFile)).toEqual({
      valid: true,
      error: "",
    });
  });

  it("rejects files of 2,097,153 bytes or larger exceeding the 2 MB limit", () => {
    const file = {
      name: "large.pdf",
      type: "application/pdf",
      size: 2097153,
    };

    const result = validateResumeFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("2 MB");
  });

  it("accepts uppercase .PDF extensions and browser empty MIME types for .pdf files", () => {
    expect(
      validateResumeFile({
        name: "RESUME.PDF",
        type: "application/pdf",
        size: 1024,
      })
    ).toEqual({ valid: true, error: "" });

    expect(
      validateResumeFile({
        name: "resume.pdf",
        type: "",
        size: 1024,
      })
    ).toEqual({ valid: true, error: "" });
  });

  it("rejects non-PDF extensions, bare .pdf names, and mismatched MIME types", () => {
    expect(
      validateResumeFile({
        name: "resume.docx",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        size: 1024,
      }).valid
    ).toBe(false);

    expect(
      validateResumeFile({
        name: "resume.docx",
        type: "",
        size: 1024,
      }).valid
    ).toBe(false);

    expect(
      validateResumeFile({
        name: ".pdf",
        type: "application/pdf",
        size: 1024,
      }).valid
    ).toBe(false);

    expect(
      validateResumeFile({
        name: "resume.pdf",
        type: "text/plain",
        size: 1024,
      }).valid
    ).toBe(false);

    expect(
      validateResumeFile({
        name: "resume.txt",
        type: "application/pdf",
        size: 1024,
      }).valid
    ).toBe(false);
  });

  it("handles missing, negative, non-finite, or invalid file metadata safely", () => {
    expect(validateResumeFile(null).valid).toBe(false);
    expect(validateResumeFile(undefined).valid).toBe(false);
    expect(validateResumeFile({}).valid).toBe(false);
    expect(
      validateResumeFile({
        name: "missing-type.pdf",
        size: 1024,
      }).valid
    ).toBe(false);
    expect(
      validateResumeFile({
        name: "empty.pdf",
        type: "application/pdf",
        size: 0,
      }).valid
    ).toBe(false);
    expect(
      validateResumeFile({
        name: "negative.pdf",
        type: "application/pdf",
        size: -10,
      }).valid
    ).toBe(false);
    expect(
      validateResumeFile({
        name: "nan.pdf",
        type: "application/pdf",
        size: Number.NaN,
      }).valid
    ).toBe(false);
    expect(
      validateResumeFile({
        name: "infinite.pdf",
        type: "application/pdf",
        size: Number.POSITIVE_INFINITY,
      }).valid
    ).toBe(false);
    expect(
      validateResumeFile({
        name: "nosize.pdf",
        type: "application/pdf",
      }).valid
    ).toBe(false);
  });
});

describe("validateResumeFiles", () => {
  it("rejects empty or multi-file selections and returns single valid file", () => {
    expect(validateResumeFiles(null).valid).toBe(false);
    expect(validateResumeFiles([]).valid).toBe(false);

    const pdf = {
      name: "cv.pdf",
      type: "application/pdf",
      size: 2048,
    };

    const multi = validateResumeFiles([pdf, pdf]);
    expect(multi.valid).toBe(false);
    expect(multi.file).toBeNull();

    const single = validateResumeFiles([pdf]);
    expect(single).toEqual({ valid: true, file: pdf, error: "" });
  });
});

describe("formatFileSize", () => {
  it("formats bytes, kilobytes, and megabytes cleanly", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(null)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MB");
  });
});

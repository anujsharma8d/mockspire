import { describe, expect, it } from "vitest";
import { DEFAULT_LANGUAGE, INTERVIEW_LANGUAGES, getLanguageName } from "./interviewLanguages";
import serverLanguages from "../../../server/services/languageService.js";

describe("interviewLanguages", () => {
  it("offers exactly the languages the server accepts", () => {
    expect(INTERVIEW_LANGUAGES.map((language) => language.id)).toEqual(
      Object.keys(serverLanguages.INTERVIEW_LANGUAGES)
    );
    expect(DEFAULT_LANGUAGE).toBe(serverLanguages.DEFAULT_LANGUAGE);
  });

  it("names a language and treats a missing one as English", () => {
    expect(getLanguageName("es-ES")).toBe("Spanish");
    expect(getLanguageName(undefined)).toBe("English");
  });
});

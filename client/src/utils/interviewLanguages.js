/**
 * Languages an interview can be held in. The id is the BCP-47 tag that is stored with the
 * session and passed to speech recognition. Keep in sync with server/services/languageService.js.
 */
export const INTERVIEW_LANGUAGES = [
  { id: "en-US", name: "English", nativeName: "English" },
  { id: "es-ES", name: "Spanish", nativeName: "Español" },
  { id: "fr-FR", name: "French", nativeName: "Français" },
  { id: "de-DE", name: "German", nativeName: "Deutsch" },
  { id: "pt-BR", name: "Portuguese (Brazil)", nativeName: "Português (Brasil)" },
];

export const DEFAULT_LANGUAGE = "en-US";

/** Interviews created before languages existed have no language and are English. */
export function getLanguageName(id = DEFAULT_LANGUAGE) {
  return INTERVIEW_LANGUAGES.find((language) => language.id === id)?.name ?? id;
}

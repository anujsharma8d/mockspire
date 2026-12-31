/**
 * Languages an interview can be held in, keyed by BCP-47 tag.
 * To add one: add it here, add its entry in localizedFallbacks.js, and add it to
 * client/src/utils/interviewLanguages.js.
 */
const INTERVIEW_LANGUAGES = {
    "en-US": "English",
    "es-ES": "Spanish",
    "fr-FR": "French",
    "de-DE": "German",
    "pt-BR": "Brazilian Portuguese"
};

const DEFAULT_LANGUAGE = "en-US";

const isSupportedLanguage = (language) =>
    typeof language === "string" && Object.hasOwn(INTERVIEW_LANGUAGES, language);

/** Sessions created before languages existed have no language and are English. */
const resolveLanguage = (language) => (isSupportedLanguage(language) ? language : DEFAULT_LANGUAGE);

/**
 * Prompt section that makes Gemini write the given fields in the interview language.
 * Empty for English, so English prompts stay exactly as they were.
 *
 * @param {string} language - BCP-47 tag
 * @param {string} fields - What the model must write in that language
 * @returns {string}
 */
const buildLanguageInstruction = (language, fields) => {
    const resolved = resolveLanguage(language);
    if (resolved === DEFAULT_LANGUAGE) return "";
    const name = INTERVIEW_LANGUAGES[resolved];

    return `

LANGUAGE:
This interview is held in ${name} (${resolved}).
- Write ${fields} in natural, professional ${name}, even if other text in this prompt is in English.
- Technical terms that ${name}-speaking engineers normally keep in English may stay in English.
- The candidate is expected to answer in ${name}. Judge the content of the answer and never lower a score because it is not in English.
- If a JSON format is specified, keep its keys and any fixed option values exactly as given.`;
};

module.exports = {
    INTERVIEW_LANGUAGES,
    DEFAULT_LANGUAGE,
    isSupportedLanguage,
    resolveLanguage,
    buildLanguageInstruction
};

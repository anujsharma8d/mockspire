import { useId } from "react";
import { Languages } from "lucide-react";
import { INTERVIEW_LANGUAGES } from "../../utils/interviewLanguages";

/**
 * Reusable selector for the language the interview is held in.
 */
const LanguageSelector = ({
  value,
  onChange,
  languages = INTERVIEW_LANGUAGES,
  className = "",
  disabled = false,
}) => {
  const headingId = useId();

  return (
    <section className={className || undefined} aria-labelledby={headingId}>
      <div className="mb-2 flex items-center gap-2">
        <Languages
          size={20}
          className="text-[#424846] dark:text-zinc-300"
          aria-hidden="true"
        />

        <h2 id={headingId} className="text-xl font-semibold">
          Interview Language
        </h2>
      </div>

      <p className="mb-4 text-sm text-[#424846] dark:text-zinc-300">
        Questions, spoken answers, and feedback will use this language.
      </p>

      <div
        role="group"
        aria-labelledby={headingId}
        className="flex flex-wrap gap-2"
      >
        {languages.map((language) => {
          const selected = value === language.id;

          return (
            <button
              key={language.id}
              type="button"
              lang={language.id}
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(language.id)}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "border-[#051916] bg-[#051916] text-white dark:border-emerald-400 dark:bg-emerald-800"
                  : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 text-[#424846] dark:text-zinc-300 hover:bg-[#eff4ff] dark:hover:bg-zinc-700"
              }`}
            >
              {language.nativeName}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default LanguageSelector;

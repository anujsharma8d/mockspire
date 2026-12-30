import { useId } from "react";
import { ListOrdered } from "lucide-react";
import { QUESTION_COUNTS } from "./setupOptions";

/**
 * Reusable segmented selector for choosing the number of interview questions.
 */
const QuestionCountSelector = ({
  value,
  onChange,
  counts = QUESTION_COUNTS,
  className = "",
  disabled = false,
}) => {
  const headingId = useId();

  return (
    <section className={className || undefined} aria-labelledby={headingId}>
      <div className="mb-2 flex items-center gap-2">
        <ListOrdered
          size={20}
          className="text-[#424846] dark:text-zinc-300"
          aria-hidden="true"
        />

        <h2 id={headingId} className="text-xl font-semibold">
          Number of Questions
        </h2>
      </div>

      <p className="mb-4 text-sm text-[#424846] dark:text-zinc-300">
        Choose how many questions you want.
      </p>

      <div
        role="group"
        aria-labelledby={headingId}
        className="flex w-fit rounded-lg border border-[#c2c8c5] dark:border-zinc-600 bg-[#eff4ff] dark:bg-zinc-700 p-1"
      >
        {counts.map((count) => {
          const selected = value === count;

          return (
            <button
              key={count}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(count)}
              className={`rounded-md px-5 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "bg-white dark:bg-zinc-800 text-[#051916] dark:text-zinc-100 shadow-sm"
                  : "text-[#424846] dark:text-zinc-300 hover:text-[#051916] dark:hover:text-zinc-100"
              }`}
            >
              {count}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default QuestionCountSelector;

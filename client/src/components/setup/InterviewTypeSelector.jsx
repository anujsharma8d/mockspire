import { useId } from "react";
import { Tags, CheckCircle } from "lucide-react";
import { INTERVIEW_TYPES } from "./setupOptions";

/**
 * Reusable selector grid for choosing the primary interview focus.
 */
const InterviewTypeSelector = ({
  value,
  onChange,
  options = INTERVIEW_TYPES,
  className = "mb-8",
  disabled = false,
}) => {
  const headingId = useId();

  return (
    <section className={className} aria-labelledby={headingId}>
      <div className="mb-2 flex items-center gap-2">
        <Tags
          size={20}
          className="text-[#424846] dark:text-zinc-300"
          aria-hidden="true"
        />

        <h2 id={headingId} className="text-xl font-semibold">
          Interview Type
        </h2>
      </div>

      <p className="mb-5 text-sm text-[#424846] dark:text-zinc-300">
        Select the primary focus of your practice session.
      </p>

      <div
        role="group"
        aria-labelledby={headingId}
        className="grid grid-cols-1 gap-5 lg:grid-cols-2"
      >
        {options.map((item) => {
          const Icon = item.icon;
          const selected = value === item.id;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(item.id)}
              className={`relative rounded-xl border p-6 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? "border-[#006c49] dark:border-emerald-400 bg-[#eff4ff] dark:bg-zinc-700 shadow-md"
                  : "border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:shadow-sm"
              }`}
            >
              {/* Icon */}
              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-full ${
                  selected
                    ? "border-2 border-[#006c49] dark:border-emerald-400 text-[#006c49] dark:text-emerald-400"
                    : "bg-[#eff4ff] dark:bg-zinc-700 text-[#424846] dark:text-zinc-300"
                }`}
              >
                <Icon size={24} aria-hidden="true" />
              </div>

              {/* Content */}
              <h3 className="mb-2 text-lg font-semibold text-[#0b1c30] dark:text-zinc-100">
                {item.title}
              </h3>

              <p className="text-sm leading-5 text-[#424846] dark:text-zinc-300">
                {item.description}
              </p>

              {/* Selected */}
              {selected && (
                <CheckCircle
                  size={22}
                  fill="#006c49"
                  className="absolute right-5 top-5 text-white"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default InterviewTypeSelector;

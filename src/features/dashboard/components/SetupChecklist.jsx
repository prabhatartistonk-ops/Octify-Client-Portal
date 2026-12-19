import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight, Rocket, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export function SetupChecklist({ steps }) {
  const [hidden, setHidden] = useState(false);
  const done = steps.filter((step) => step.done).length;
  if (hidden || done === steps.length) return null;
  const percent = Math.round((done / steps.length) * 100);
  const next = steps.find((step) => !step.done);

  return (
    <section
      aria-labelledby="setup-title"
      className="relative overflow-hidden rounded-2xl border border-brand/25 bg-surface shadow-card"
    >
      <div className="pointer-events-none absolute inset-0 bg-glow opacity-70" aria-hidden="true" />
      <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex min-w-0 flex-col gap-3 lg:w-80 lg:shrink-0">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-on-brand">
              <Rocket className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="setup-title" className="text-base font-semibold">
                Finish setting up Octify
              </h2>
              <p className="text-sm text-muted">
                {done} of {steps.length} steps done
              </p>
            </div>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-chart-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Setup progress"
          >
            <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
          </div>
          {next && (
            <Link
              to={next.to}
              className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-brand-fg hover:underline"
            >
              Next: {next.label}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <ol className="grid flex-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.id}>
              <Link
                to={step.to}
                className={cn(
                  "flex h-full items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                  step.done
                    ? "border-line bg-surface-muted/50 text-muted"
                    : "border-line-strong bg-surface text-ink hover:border-brand/50",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    step.done ? "bg-success text-white dark:text-background" : "border border-line-strong text-muted",
                  )}
                >
                  {step.done ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
                </span>
                <span className={cn(step.done && "line-through decoration-line-strong")}>{step.label}</span>
                <span className="sr-only">{step.done ? "(done)" : "(to do)"}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="Hide setup checklist"
        className="absolute top-3 right-3 rounded-lg p-1.5 text-muted hover:bg-surface-muted hover:text-ink"
      >
        <X className="size-4" />
      </button>
    </section>
  );
}

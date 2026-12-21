import { NavLink } from "react-router-dom";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";
import { STEPS } from "../data/onboardingConfig";

// Step bar for the production application forms.
export function OnboardingSteps({ stepState }) {
  return (
    <nav aria-label="Application steps">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((step, index) => {
          const done = stepState[step.id];
          return (
            <li key={step.id}>
              <NavLink
                to={step.to}
                className={({ isActive }) =>
                  cn(
                    "flex h-full items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                    isActive ? "border-brand bg-brand-soft/60" : "border-line bg-surface hover:border-line-strong",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                        done && "bg-success text-white dark:text-background",
                        !done && isActive && "bg-brand text-on-brand",
                        !done && !isActive && "border border-line-strong text-muted",
                      )}
                    >
                      {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[11px] font-medium text-muted">Step {index + 1}</span>
                      <span
                        className={cn("block truncate text-sm font-medium", isActive ? "text-ink" : "text-ink-soft")}
                      >
                        <span className="hidden lg:inline">{step.label}</span>
                        <span className="lg:hidden">{step.short}</span>
                      </span>
                      <span className="sr-only">{done ? " (complete)" : ""}</span>
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

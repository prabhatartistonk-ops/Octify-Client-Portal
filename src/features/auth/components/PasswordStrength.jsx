/* oxlint-disable no-unused-vars -- the meter markup is commented out below for now; remove this line when it is turned back on */
import { Check, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { getPasswordChecks, getPasswordStrength } from "../utils/validation";

const SEGMENTS = 4;
const SCORE_COLOURS = ["bg-danger", "bg-danger", "bg-warning", "bg-info", "bg-success"];
const LABEL_COLOURS = ["text-danger", "text-danger", "text-warning", "text-info", "text-success"];

// Strength meter and live rule checklist for new passwords (PR-015).
export function PasswordStrength({ password, id }) {
  const { score, label } = getPasswordStrength(password);
  const checks = getPasswordChecks(password);
  const filled = password ? Math.max(1, score) : 0;

  return (
    <div id={id} className=" ">
      {/* <div className="flex items-center gap-3">
        <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
          {Array.from({ length: SEGMENTS }, (_, index) => (
            <span
              key={index}
              className={cn(
                "h-1.5 rounded-full transition-colors",
                index < filled ? SCORE_COLOURS[score] : "bg-line-strong",
              )}
            />
          ))}
        </div>
        <span className={cn("min-w-14 text-right text-xs font-semibold", LABEL_COLOURS[score])} aria-live="polite">
          {label}
        </span>
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {checks.map((check) => (
          <li
            key={check.id}
            className={cn("flex items-center gap-2 text-xs", check.passed ? "text-success" : "text-muted")}
          >
            {check.passed ? (
              <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
            ) : (
              <X className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {check.label}
              <span className="sr-only">{check.passed ? " (done)" : " (missing)"}</span>
            </span>
          </li>
        ))}
      </ul> */}
    </div>
  );
}

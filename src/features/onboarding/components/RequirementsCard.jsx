import { Link } from "react-router-dom";
import { Check, ChevronRight, CircleDashed } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { cn } from "../../../lib/utils";

// Checks that must pass before the production request can be sent (PR-025).
export function RequirementsCard({ requirements, editable }) {
  const done = requirements.filter((item) => item.done).length;
  return (
    <section aria-labelledby="requirements-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="requirements-title">Before you request Production</span>}
        description={`${done} of ${requirements.length} checks complete`}
      />
      <ul className="divide-y divide-line">
        {requirements.map((item) => {
          const content = (
            <>
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full",
                  item.done ? "bg-success text-white dark:text-background" : "text-muted",
                )}
              >
                {item.done ? (
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <CircleDashed className="size-5" aria-hidden="true" />
                )}
              </span>
              <span className={cn("flex-1 text-sm", item.done ? "text-ink-soft" : "font-medium text-ink")}>
                {item.label}
                <span className="sr-only">{item.done ? " (complete)" : " (to do)"}</span>
              </span>
              {!item.done && editable && (
                <span className="flex items-center gap-0.5 text-xs font-semibold text-brand-fg">
                  Complete
                  <ChevronRight className="size-4" aria-hidden="true" />
                </span>
              )}
            </>
          );
          return (
            <li key={item.id}>
              {!item.done && editable ? (
                <Link
                  to={item.to}
                  className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-surface-muted/60"
                >
                  {content}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-6 py-3">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

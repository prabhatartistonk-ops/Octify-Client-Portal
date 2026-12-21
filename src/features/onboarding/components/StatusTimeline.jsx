import { Check } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { cn } from "../../../lib/utils";
import { STATUSES, TIMELINE } from "../data/onboardingConfig";

// Where the company is on the path to Production. Lists every PR-022 status.
export function StatusTimeline({ status }) {
  const current = STATUSES[status].step;
  const restricted = current === null;
  return (
    <section aria-labelledby="timeline-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader title={<span id="timeline-title">Onboarding path</span>} />
      <ol className="flex flex-col px-6 py-5">
        {TIMELINE.map((item, index) => {
          const done = !restricted && item.step < current;
          const active = !restricted && item.step === current;
          const shown = active ? status : item.statuses.join(" or ");
          const failed = active && STATUSES[status].tone === "danger";
          return (
            <li key={item.step} className="relative flex gap-3 pb-5 last:pb-0">
              {index < TIMELINE.length - 1 && (
                <span
                  className={cn("absolute top-7 bottom-1 left-3 w-px", done ? "bg-brand" : "bg-line-strong")}
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  "relative grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold",
                  done && "border-brand bg-brand text-on-brand",
                  active && !failed && "border-brand bg-brand-soft text-brand-fg",
                  failed && "border-danger bg-danger-soft text-danger",
                  !done && !active && "border-line-strong bg-surface text-muted",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
              </span>
              <div className="min-w-0 leading-tight">
                <p className={cn("text-sm font-medium", active ? "text-ink" : done ? "text-ink-soft" : "text-muted")}>
                  {item.label}
                  <span className="sr-only">{done ? " (done)" : active ? " (current)" : ""}</span>
                </p>
                <p className={cn("mt-0.5 text-xs", active ? "font-medium text-brand-fg" : "text-muted")}>{shown}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="border-t border-line px-6 py-3 text-xs text-muted">
        Octify can also mark an account <span className="font-medium text-ink-soft">Suspended</span> or{" "}
        <span className="font-medium text-ink-soft">Closed</span> at any stage.
      </p>
    </section>
  );
}

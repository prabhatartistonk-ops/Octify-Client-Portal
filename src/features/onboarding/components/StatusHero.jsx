import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { STATUSES } from "../data/onboardingConfig";
import { OnboardingStatusBadge } from "./OnboardingStatusBadge";

const ICON_TONES = {
  neutral: "bg-surface-muted text-ink-soft",
  info: "bg-info-soft text-info",
  brand: "bg-brand-soft text-brand-fg",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
};

// Current onboarding status, always visible to the company (PR-022).
export function StatusHero({ status, submittedAt, reference, progress, action }) {
  const config = STATUSES[status];
  const Icon = config.icon;
  return (
    <section
      aria-labelledby="status-title"
      className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
    >
      <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", ICON_TONES[config.tone])}>
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted">Current status</span>
            <OnboardingStatusBadge status={status} />
          </div>
          <h2 id="status-title" className="mt-1.5 text-xl font-semibold tracking-tight">
            {config.title}
          </h2>
          <p className="mt-1 max-w-2xl text-muted">{config.text}</p>
          {submittedAt && (
            <p className="mt-2 text-xs text-muted">
              Request sent {formatDateTime(submittedAt)}
              {reference && (
                <>
                  {" · "}Reference <span className="font-mono text-ink-soft">{reference}</span>
                </>
              )}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 lg:w-64 lg:shrink-0">
          {progress && (
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-ink-soft">Application</span>
                <span className="text-muted tabular-nums">
                  {progress.done} of {progress.total} done
                </span>
              </div>
              <div
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-chart-track"
                role="progressbar"
                aria-label="Application progress"
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.done}
              >
                <div
                  className="h-full rounded-full bg-chart-1 transition-all"
                  style={{ width: `${(progress.done / progress.total) * 100}%` }}
                />
              </div>
            </div>
          )}
          {action}
        </div>
      </div>
    </section>
  );
}

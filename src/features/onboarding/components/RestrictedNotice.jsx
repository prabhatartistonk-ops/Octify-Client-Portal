import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { cn } from "../../../lib/utils";
import { ALLOWED_IMPACT, RESTRICTION_IMPACT, STATUSES } from "../data/onboardingConfig";

// Suspended or Closed account (PR-028): why, and what still works.
export function RestrictedNotice({ status, reason, exportLink = true }) {
  const config = STATUSES[status];
  const Icon = config.icon;
  const suspended = status === "Suspended";
  return (
    <section
      aria-labelledby="restricted-title"
      className={cn("rounded-2xl border bg-surface shadow-card", suspended ? "border-danger/40" : "border-line-strong")}
    >
      <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-start sm:p-6">
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-2xl",
            suspended ? "bg-danger-soft text-danger" : "bg-surface-muted text-ink-soft",
          )}
        >
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="restricted-title" className="text-xl font-semibold tracking-tight">
            {config.title}
          </h2>
          <p className="mt-1 text-muted">{config.text}</p>
          {reason && (
            <p className="mt-3 rounded-xl bg-surface-muted px-3 py-2 text-sm text-ink-soft">
              <span className="font-semibold text-ink">Reason: </span>
              {reason}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link to="/support" className={buttonClasses({ size: "sm" })}>
            Contact support
          </Link>
          {!suspended && exportLink && (
            <Link to="/security/account" className={buttonClasses({ variant: "outline", size: "sm" })}>
              Download your data
            </Link>
          )}
          {suspended && (
            <Link to="/billing" className={buttonClasses({ variant: "outline", size: "sm" })}>
              Open Wallet & Billing
            </Link>
          )}
        </div>
      </div>
      <div className="px-5 py-4 sm:px-6">
        <h3 className="text-sm font-semibold">What this means for your account</h3>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {RESTRICTION_IMPACT.map((item) => {
            const value = item[status];
            const allowed = ALLOWED_IMPACT.includes(value);
            return (
              <div key={item.id} className="flex items-start gap-2.5">
                {allowed ? (
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <X className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
                )}
                <div className="min-w-0 text-sm leading-tight">
                  <dt className="font-medium text-ink">{item.label}</dt>
                  <dd className="mt-0.5 text-muted">{value}</dd>
                </div>
              </div>
            );
          })}
        </dl>
        {!suspended && (
          <p className="mt-4 text-xs text-muted">
            Closing an account doesn't delete records Octify must keep by law. They're deleted when the retention period
            ends.
          </p>
        )}
      </div>
    </section>
  );
}

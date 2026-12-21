import { Link } from "react-router-dom";
import { Check, FlaskConical, Lock, Rocket } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { canAccess } from "../../../lib/permissions";
import { cn } from "../../../lib/utils";
import { PRODUCTION_FEATURES, SANDBOX_FEATURES } from "../data/onboardingConfig";

// Sandbox: what can be done and the usage limits (PR-023, PR-259 to PR-264).
export function SandboxAccessCard({ available, usage, role, status }) {
  const lockedText =
    status === "Registration Pending"
      ? "Opens after your registration checks."
      : `Not available while the account is ${status?.toLowerCase()}.`;
  return (
    <section aria-labelledby="sandbox-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={
          <span id="sandbox-title" className="flex items-center gap-2">
            <FlaskConical className="size-4 text-sandbox" aria-hidden="true" />
            Sandbox access
          </span>
        }
        description={available ? "Free test environment with sample data." : lockedText}
      />
      <div className="flex flex-col gap-5 px-6 py-5">
        <ul className="flex flex-col gap-2">
          {SANDBOX_FEATURES.map((feature) => {
            const open = available && (!feature.module || canAccess(role, feature.module));
            return (
              <li key={feature.label} className="flex items-center gap-2.5 text-sm">
                {open ? (
                  <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <Lock className="size-4 shrink-0 text-muted" aria-hidden="true" />
                )}
                {open ? (
                  <Link to={feature.to} className="text-ink-soft hover:text-brand-fg hover:underline">
                    {feature.label}
                  </Link>
                ) : (
                  <span className="text-muted">{feature.label}</span>
                )}
              </li>
            );
          })}
        </ul>

        {available && (
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Sandbox limits</p>
            {usage.map((item) => {
              const share = Math.min(item.used / item.limit, 1);
              return (
                <div key={item.id}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-ink-soft">{item.label}</span>
                    <span className="font-semibold tabular-nums">
                      {item.used} / {item.limit}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-chart-track"
                    role="progressbar"
                    aria-label={item.label}
                    aria-valuemin={0}
                    aria-valuemax={item.limit}
                    aria-valuenow={item.used}
                  >
                    <div
                      className={cn("h-full rounded-full", share >= 0.9 ? "bg-warning" : "bg-sandbox")}
                      style={{ width: `${share * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="rounded-xl bg-sandbox-soft px-3 py-2 text-xs text-sandbox">
          Sandbox never gives Production access. Test data can't be moved to Production.
        </p>
      </div>
    </section>
  );
}

// What Production unlocks once Octify approves the company (PR-027).
export function ProductionAccessCard({ active }) {
  return (
    <section aria-labelledby="production-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={
          <span id="production-title" className="flex items-center gap-2">
            <Rocket className={cn("size-4", active ? "text-success" : "text-muted")} aria-hidden="true" />
            Production access
          </span>
        }
        description={active ? "Unlocked for your company." : "Unlocks after Octify approves your application."}
      />
      <ul className="flex flex-col gap-2 px-6 py-5">
        {PRODUCTION_FEATURES.map((feature) => (
          <li key={feature} className="flex items-center gap-2.5 text-sm">
            {active ? (
              <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Lock className="size-4 shrink-0 text-muted" aria-hidden="true" />
            )}
            <span className={active ? "text-ink-soft" : "text-muted"}>{feature}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

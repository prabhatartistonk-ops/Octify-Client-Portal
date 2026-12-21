import { Link } from "react-router-dom";
import { PLANS } from "../../features/onboarding/data/onboardingConfig";
import { useOnboardingStore } from "../../features/onboarding/stores/useOnboardingStore";
import { DEMO_WALLET } from "../../lib/demoData";
import { formatMoney } from "../../lib/formatters";
import { cn } from "../../lib/utils";
import { buttonClasses } from "../ui/buttonClasses";

// Prepaid wallet at the foot of the menu (PR-300 to PR-310). Billing roles only.
export function WalletCard({ onNavigate }) {
  const planId = useOnboardingStore((state) => state.agreements.plan);
  const plan = PLANS.find((item) => item.id === planId)?.title ?? "Not chosen yet";
  const { available, reserved, currency, lowBalanceAlert } = DEMO_WALLET;
  const negative = available < 0;
  const low = !negative && available < lowBalanceAlert;
  const chip = negative
    ? { text: "Below zero", tone: "bg-danger-soft text-danger" }
    : low
      ? { text: "Running low", tone: "bg-warning-soft text-warning" }
      : { text: "Funded", tone: "bg-success-soft text-success" };

  return (
    <section aria-label="Wallet" className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">Available to spend</p>
        <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-medium", chip.tone)}>{chip.text}</span>
      </div>
      <p
        className={cn(
          "mt-1 text-[1.625rem] leading-tight font-semibold tracking-tight tabular-nums",
          negative ? "text-danger" : "text-ink",
        )}
      >
        {formatMoney(available, currency)}
      </p>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2 text-sm">
        <span className="text-ink-soft">Reserved</span>
        <span className="text-ink tabular-nums">{formatMoney(reserved, currency)}</span>
      </div>
      {(negative || low) && (
        <p className={cn("mt-3 text-sm", negative ? "text-danger" : "text-warning")}>
          {negative
            ? "New sessions are paused until you top up."
            : `Below your ${formatMoney(lowBalanceAlert, currency)} alert level.`}
        </p>
      )}
      <Link to="/billing" onClick={onNavigate} className={buttonClasses({ fullWidth: true, className: "mt-3 h-10" })}>
        Top up
      </Link>
      <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-sm text-muted">
        Plan <span className="truncate font-medium text-ink">{plan}</span>
      </p>
    </section>
  );
}

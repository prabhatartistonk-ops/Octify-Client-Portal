import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";

export function WalletSpending({ wallet, spending, rangeLabel }) {
  const low = wallet.available < wallet.lowBalanceAlert;
  const max = Math.max(...spending.points.map((point) => point.amount), 1);
  return (
    <section aria-labelledby="wallet-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="wallet-title">Wallet & spending</span>}
        action={
          <Link to="/billing" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Top up
          </Link>
        }
      />
      <div className="flex flex-col gap-5 px-6 py-5">
        <div>
          <p className="text-sm text-muted">Available balance</p>
          <p className={cn("mt-1 text-3xl font-semibold tracking-tight tabular-nums", low && "text-danger")}>
            {formatMoney(wallet.available, wallet.currency)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {formatMoney(wallet.reserved, wallet.currency)} reserved for sessions in progress
          </p>
          {low && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger">
              <TriangleAlert className="size-3.5" aria-hidden="true" />
              Below your {formatMoney(wallet.lowBalanceAlert, wallet.currency)} alert level
            </p>
          )}
        </div>

        <div className="border-t border-line pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-muted">Spent, {rangeLabel}</p>
            <p className="font-semibold tabular-nums">{formatMoney(spending.total, spending.currency)}</p>
          </div>
          <div
            className="mt-3 flex h-16 items-end gap-[2px]"
            role="img"
            aria-label={`Verification spending ${rangeLabel}: ${formatMoney(spending.total, spending.currency)}`}
          >
            {spending.points.map((point, index) => (
              <span
                key={point.label + index}
                title={`${point.label}: ${formatMoney(point.amount, spending.currency)}`}
                className="min-w-0 flex-1 rounded-t-[3px] bg-chart-1/80"
                style={{ height: `${Math.max((point.amount / max) * 100, point.amount ? 4 : 0)}%` }}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            Average {formatMoney(spending.perSession, spending.currency)} per session
          </p>
        </div>
      </div>
    </section>
  );
}

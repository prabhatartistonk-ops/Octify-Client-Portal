import { Link } from "react-router-dom";
import { Wallet } from "lucide-react";
import { DEMO_WALLET } from "../../lib/demoData";
import { formatMoney } from "../../lib/formatters";
import { canAccess } from "../../lib/permissions";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";

// Wallet balance link. Shown only to roles that can open Wallet & Billing.
export function WalletChip({ className, onNavigate }) {
  const role = useAuthStore((state) => state.user?.role);
  if (!canAccess(role, "billing")) return null;
  const negative = DEMO_WALLET.available < 0;
  return (
    <Link
      to="/billing"
      onClick={onNavigate}
      aria-label={`Wallet balance ${formatMoney(DEMO_WALLET.available, DEMO_WALLET.currency)}`}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-medium whitespace-nowrap text-ink hover:bg-surface-muted",
        negative && "border-danger/40 text-danger",
        className,
      )}
    >
      <Wallet className="size-4 shrink-0 text-muted" aria-hidden="true" />
      {formatMoney(DEMO_WALLET.available, DEMO_WALLET.currency)}
    </Link>
  );
}

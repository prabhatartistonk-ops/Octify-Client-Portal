import { Link } from "react-router-dom";
import { Wallet } from "lucide-react";
import { formatMoney } from "../../lib/formatters";
import { canAccess } from "../../lib/permissions";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useWalletStore } from "../../features/billing/stores/useWalletStore";

export function WalletChip({ className, onNavigate }) {
  const role = useAuthStore((state) => state.user?.role);
  const available = useWalletStore((state) => state.available);
  if (!canAccess(role, "billing")) return null;
  const negative = available < 0;
  return (
    <Link
      to="/billing/wallet"
      onClick={onNavigate}
      aria-label={`Wallet balance ${formatMoney(available)}`}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-medium whitespace-nowrap text-ink hover:bg-surface-muted",
        negative && "border-danger/40 text-danger",
        className,
      )}
    >
      <Wallet className="size-4 shrink-0 text-muted" aria-hidden="true" />
      {formatMoney(available)}
    </Link>
  );
}

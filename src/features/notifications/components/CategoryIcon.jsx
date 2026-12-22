import {
  CircleCheck,
  CreditCard,
  Database,
  Megaphone,
  Plug,
  ShieldAlert,
  UserCheck,
  UserCog,
  Wallet,
  Wrench,
} from "lucide-react";
import { cn } from "../../../lib/utils";

const ICONS = {
  verification: [CircleCheck, "bg-brand-soft text-brand-fg"],
  review: [UserCheck, "bg-info-soft text-info"],
  billing: [CreditCard, "bg-surface-muted text-ink-soft"],
  wallet: [Wallet, "bg-warning-soft text-warning"],
  integration: [Plug, "bg-danger-soft text-danger"],
  storage: [Database, "bg-danger-soft text-danger"],
  security: [ShieldAlert, "bg-danger-soft text-danger"],
  account: [UserCog, "bg-surface-muted text-ink-soft"],
  announcement: [Megaphone, "bg-success-soft text-success"],
  maintenance: [Wrench, "bg-surface-muted text-ink-soft"],
};

export function CategoryIcon({ category, className }) {
  const [Icon, tone] = ICONS[category] ?? ICONS.account;
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", tone, className)} aria-hidden="true">
      <Icon className="size-4" />
    </span>
  );
}

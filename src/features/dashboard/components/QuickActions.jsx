import { Link } from "react-router-dom";
import { ArrowUpRight, ClipboardCheck, KeyRound, Link2, ScanFace, UserPlus, Wallet, Workflow } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { canAccess } from "../../../lib/permissions";
import { useAuthStore } from "../../auth/stores/useAuthStore";

const ACTIONS = [
  {
    id: "session",
    module: "verifications",
    to: "/verifications/users?new=1",
    label: "Create verification session",
    text: "Start one for a customer",
    icon: ScanFace,
  },
  {
    id: "link",
    module: "verifications",
    to: "/verifications/users/links?new=1",
    label: "Generate verification link",
    text: "Single-use or reusable",
    icon: Link2,
  },
  {
    id: "review",
    module: "review",
    to: "/review",
    label: "Review flagged records",
    text: "Sessions waiting for you",
    icon: ClipboardCheck,
  },
  {
    id: "workflow",
    module: "workflows",
    to: "/workflows/new",
    label: "Create workflow",
    text: "No-code builder",
    icon: Workflow,
  },
  {
    id: "invite",
    module: "team",
    to: "/team?invite=1",
    label: "Invite team member",
    text: "Add and assign a role",
    icon: UserPlus,
  },
  {
    id: "keys",
    module: "developers",
    to: "/developers",
    label: "Open developer tools",
    text: "Sandbox and production",
    icon: KeyRound,
  },
  { id: "topup", module: "billing", to: "/billing", label: "Add wallet funds", text: "Prepaid balance", icon: Wallet },
];

export function QuickActions({ reviewWaiting }) {
  const role = useAuthStore((state) => state.user?.role);
  const actions = ACTIONS.filter((action) => canAccess(role, action.module));
  if (actions.length === 0) return null;
  return (
    <section aria-labelledby="quick-actions" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader title={<span id="quick-actions">Quick actions</span>} />
      <ul className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-1">
        {actions.map(({ id, to, label, text, icon: Icon }) => (
          <li key={id}>
            <Link
              to={to}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-muted"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface-muted text-ink-soft transition-colors group-hover:border-brand/40 group-hover:text-brand-fg">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-sm font-medium text-ink">{label}</span>
                <span className="block text-xs text-muted">
                  {id === "review" && reviewWaiting != null ? `${reviewWaiting} waiting` : text}
                </span>
              </span>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

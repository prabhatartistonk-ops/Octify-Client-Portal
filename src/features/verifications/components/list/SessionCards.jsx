import { Link } from "react-router-dom";
import {
  ArrowRight,
  Ban,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  CircleSlash,
  CircleX,
  Hourglass,
  Loader,
  LoaderCircle,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  TimerOff,
} from "lucide-react";
import { formatDate } from "../../../../lib/formatters";
import { cn } from "../../../../lib/utils";
import { RISK_LEVELS, SESSION_STATUSES } from "../../data/verificationsConfig";
import { Avatar } from "../Avatar";

const STATUS_ICONS = {
  pending: Hourglass,
  inProgress: Loader,
  processing: LoaderCircle,
  approved: CircleCheck,
  rejected: CircleX,
  review: CircleAlert,
  resubmission: RotateCcw,
  expired: TimerOff,
  cancelled: Ban,
  abandoned: CircleSlash,
};
const RISK_ICONS = { Low: ShieldCheck, Medium: ShieldAlert, High: ShieldX, Unknown: Shield };
const TONES = {
  neutral: "bg-surface-muted text-muted",
  brand: "bg-brand-soft text-brand-fg",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

// A status or risk shown as its icon in its colour. The name is in the tooltip and for screen readers.
function StateIcon({ label, title, icon: Icon, tone }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted">{label}</span>
      <span
        title={title}
        className={cn("grid size-6 place-items-center rounded-full ring-1 ring-current/20 ring-inset", TONES[tone])}
      >
        <Icon className="size-3.5" aria-hidden="true" />
        <span className="sr-only">{title}</span>
      </span>
    </div>
  );
}

// One session as a card (card view): who, status, risk and date. Details open on the session page.
function SessionCard({ record, active, selected, onSelect, onOpen, canSeeCustomer }) {
  const name = !canSeeCustomer ? "Name hidden" : record.customerName !== "—" ? record.customerName : "No name yet";
  const status = SESSION_STATUSES[record.status];
  const risk = RISK_LEVELS[record.risk] ?? RISK_LEVELS.Unknown;
  const detailUrl = `/verifications/users/${record.id}`;

  return (
    <article
      onClick={() => onOpen(record.id)}
      aria-current={active || undefined}
      className={cn(
        "flex cursor-pointer flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong",
        active && "border-brand/60 bg-surface-muted/40",
      )}
    >
      <header className="flex items-start gap-4">
        <Avatar name={canSeeCustomer ? record.customerName : null} country={record.country} size="card" />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-2">
            <Link
              to={detailUrl}
              onClick={(event) => event.stopPropagation()}
              title={name}
              className="min-w-0 truncate text-base font-semibold text-ink hover:underline"
            >
              {name}
            </Link>
            {record.environment === "sandbox" && (
              <span className="shrink-0 rounded-md bg-sandbox-soft px-2 py-0.5 text-xs font-medium text-sandbox">
                Sandbox
              </span>
            )}
          </p>
          <p
            title={record.ref ? `${record.id} · ${record.ref}` : record.id}
            className="mt-1 truncate font-mono text-xs text-muted"
          >
            {record.id}
            {record.ref && <> · {record.ref}</>}
          </p>
        </div>
        <input
          type="checkbox"
          aria-label={`Select ${record.id}`}
          checked={selected}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onSelect(record.id, event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-brand"
        />
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4">
        <StateIcon
          label="Status"
          title={status?.label ?? record.status}
          icon={STATUS_ICONS[record.status] ?? Hourglass}
          tone={status?.tone ?? "neutral"}
        />
        <StateIcon label="Risk" title={risk.label} icon={RISK_ICONS[record.risk] ?? Shield} tone={risk.tone} />
        <span className="ml-auto flex items-center gap-1.5 text-sm text-ink-soft">
          <CalendarDays className="size-4 text-muted" aria-hidden="true" />
          {formatDate(record.createdAt)}
        </span>
      </div>

      <Link
        to={detailUrl}
        onClick={(event) => event.stopPropagation()}
        className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-fg hover:underline"
      >
        Read more
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

export function SessionCards({ rows, activeId, onOpen, selected, onSelect, access }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] items-start gap-4 p-4 sm:p-5">
      {rows.map((record) => (
        <SessionCard
          key={record.id}
          record={record}
          active={record.id === activeId}
          selected={selected.includes(record.id)}
          onSelect={onSelect}
          onOpen={onOpen}
          canSeeCustomer={access.canSeeCustomer}
        />
      ))}
    </div>
  );
}

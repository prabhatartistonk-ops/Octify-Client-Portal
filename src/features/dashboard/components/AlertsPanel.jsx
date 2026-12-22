import { useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { canAccess } from "../../../lib/permissions";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";

const TONE = {
  danger: { icon: CircleAlert, dot: "bg-danger", iconBox: "bg-danger-soft text-danger" },
  warning: { icon: TriangleAlert, dot: "bg-warning", iconBox: "bg-warning-soft text-warning" },
  info: { icon: Info, dot: "bg-info", iconBox: "bg-info-soft text-info" },
};

// The most urgent alerts come first; the rest open on request so the panel stays short.
const FIRST = 4;

export function AlertsPanel({ alerts }) {
  const role = useAuthStore((state) => state.user?.role);
  const [showAll, setShowAll] = useState(false);
  const visible = alerts.filter((alert) => alert.module === null || canAccess(role, alert.module));
  const listed = showAll ? visible : visible.slice(0, FIRST);
  const hidden = visible.length - FIRST;
  return (
    <section aria-labelledby="alerts-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="alerts-title">Needs attention</span>}
        action={
          visible.length > 0 && (
            <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
              {visible.length}
            </span>
          )
        }
      />
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <BellRing className="size-6 text-muted" aria-hidden="true" />
          <p className="text-sm text-muted">Nothing needs your attention right now.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {listed.map((alert) => {
            const tone = TONE[alert.tone];
            const Icon = tone.icon;
            return (
              <li key={alert.id} className="flex gap-3 px-5 py-4">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone.iconBox)}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{alert.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed break-words text-muted">{alert.text}</p>
                  <Link to={alert.to} className="mt-2 inline-block text-xs font-semibold text-brand-fg hover:underline">
                    {alert.action}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          aria-expanded={showAll}
          className="w-full rounded-b-2xl border-t border-line px-5 py-3 text-left text-xs font-semibold text-brand-fg hover:bg-surface-muted/60"
        >
          {showAll ? "Show fewer" : `Show ${hidden} more`}
        </button>
      )}
    </section>
  );
}

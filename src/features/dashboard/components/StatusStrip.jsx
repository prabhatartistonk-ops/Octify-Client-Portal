import { Link } from "react-router-dom";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";

const ITEMS = [
  { key: "pending", label: "Pending", dot: "bg-muted" },
  { key: "inProgress", label: "In progress", dot: "bg-chart-1" },
  { key: "review", label: "Manual review", dot: "bg-chart-3" },
  { key: "approved", label: "Approved", dot: "bg-chart-2" },
  { key: "rejected", label: "Rejected", dot: "bg-chart-4" },
];

export function StatusStrip({ totals, linkable }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {ITEMS.map((item) => {
        const content = (
          <>
            <span className="flex items-center gap-2 text-xs font-medium text-muted">
              <span className={cn("size-2 rounded-full", item.dot)} aria-hidden="true" />
              {item.label}
            </span>
            <span className="text-xl font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(totals[item.key])}
            </span>
          </>
        );
        const box = "flex flex-col gap-1 rounded-xl border border-line bg-surface px-4 py-3 shadow-card";
        return (
          <li key={item.key}>
            {linkable ? (
              <Link
                to={`/verifications/users?status=${item.key}`}
                className={cn(box, "transition-colors hover:border-brand/40")}
              >
                {content}
              </Link>
            ) : (
              <div className={box}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

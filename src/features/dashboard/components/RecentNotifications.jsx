import { Link } from "react-router-dom";
import { ArrowRight, Bell } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { cn } from "../../../lib/utils";
import { timeAgo } from "./timeAgo";

export function RecentNotifications({ notifications }) {
  const unread = notifications.filter((item) => item.unread).length;
  return (
    <section aria-labelledby="notifications-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="notifications-title">Recent notifications</span>}
        description={unread ? `${unread} unread` : "All caught up"}
        action={
          <Link
            to="/notifications"
            className="inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-brand-fg hover:underline"
          >
            View all
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <Bell className="size-6 text-muted" aria-hidden="true" />
          <p className="text-sm text-muted">No notifications yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {notifications.map((item) => (
            <li key={item.id} className="flex gap-3 px-5 py-3.5">
              <span
                className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.unread ? "bg-brand" : "bg-transparent")}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm", item.unread ? "font-semibold text-ink" : "text-ink-soft")}>
                  {item.title}
                  {item.unread && <span className="sr-only"> (unread)</span>}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {item.category} · {timeAgo(item.minutesAgo)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

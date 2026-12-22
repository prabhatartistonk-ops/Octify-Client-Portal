import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Settings2 } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SelectBase } from "../../../components/ui/Select";
import { cn } from "../../../lib/utils";
import { timeAgo } from "../../team/utils/team";
import { Segmented } from "../../workflows/components/builder/parts";
import { CategoryIcon } from "../components/CategoryIcon";
import { CATEGORIES } from "../data/notificationConfig";
import { useNotifications } from "../hooks/useNotifications";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";

const ALL = "all";
const DAY = 24 * 60 * 60 * 1000;

function groupOf(iso, now) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const time = new Date(iso).getTime();
  if (time >= start.getTime()) return "Today";
  if (time >= start.getTime() - DAY) return "Yesterday";
  return "Earlier";
}

// 14.4 Notification centre (PR-331, PR-332): view, mark read, filter and open the related page.
export default function NotificationsPage() {
  const { loading, failed, retry } = useListState();
  const navigate = useNavigate();
  const items = useNotifications();
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const [view, setView] = useState("all");
  const [category, setCategory] = useState(ALL);
  const [now] = useState(() => Date.now());

  const unread = items.filter((item) => !item.read);
  const rows = items.filter(
    (item) => (view === "all" || !item.read) && (category === ALL || item.category === category),
  );
  const groups = useMemo(() => {
    const map = {};
    rows.forEach((item) => (map[groupOf(item.at, now)] ??= []).push(item));
    return ["Today", "Yesterday", "Earlier"].filter((key) => map[key]).map((key) => [key, map[key]]);
  }, [rows, now]);
  const categories = Object.entries(CATEGORIES).filter(([key]) => items.some((item) => item.category === key));

  function open(item) {
    markRead(item.id);
    if (item.to !== "/notifications") navigate(item.to);
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Updates about verifications, reviews, billing, integrations, storage and your account."
        actions={
          <Link to="/settings/notifications" className={buttonClasses({ variant: "outline", size: "sm" })}>
            <Settings2 className="size-4" aria-hidden="true" />
            Preferences
          </Link>
        }
      />
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <Segmented
            label="Show"
            group="notif-view"
            options={[
              { value: "all", label: "All" },
              { value: "unread", label: `Unread ${unread.length}` },
            ]}
            value={view}
            onChange={setView}
          />
          <SelectBase
            aria-label="Category"
            size="sm"
            prefix="Category"
            options={[
              { value: ALL, label: "All" },
              ...categories.map(([value, item]) => ({ value, label: item.label })),
            ]}
            value={category}
            onChange={setCategory}
            className="w-fit"
            menuClassName="w-60"
          />
          <Button
            size="sm"
            variant="ghost"
            className="sm:ml-auto"
            disabled={!unread.length}
            onClick={() => markAllRead(unread.map((item) => item.id))}
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all as read
          </Button>
        </div>

        {loading ? (
          <ListLoading label="Loading notifications" />
        ) : failed ? (
          <ListError what="notifications" onRetry={retry} />
        ) : groups.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Bell className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{view === "unread" ? "You're all caught up" : "No notifications here"}</p>
            <p className="max-w-sm text-sm text-muted">New updates show up here as they happen.</p>
          </div>
        ) : (
          groups.map(([label, list]) => (
            <div key={label}>
              <h2 className="border-b border-line bg-surface-muted/50 px-5 py-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
                {label}
              </h2>
              <ul className="divide-y divide-line">
                {list.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "group relative flex gap-3 px-5 py-4 transition-colors hover:bg-surface-muted/50",
                      !item.read && "bg-brand-soft/30",
                    )}
                  >
                    <CategoryIcon category={item.category} />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => open(item)}
                        className="text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                      >
                        <span className={cn("text-sm", item.read ? "text-ink-soft" : "font-semibold text-ink")}>
                          {item.title}
                        </span>
                        {!item.read && <span className="sr-only"> (unread)</span>}
                      </button>
                      <p className="mt-0.5 text-sm text-muted">{item.body}</p>
                      <p className="mt-1 text-xs text-muted">
                        {CATEGORIES[item.category].label} · {timeAgo(item.at, now)}
                      </p>
                    </div>
                    <div className="relative z-10 flex shrink-0 items-start gap-2">
                      {!item.read && <span className="mt-2 size-2 rounded-full bg-brand" aria-hidden="true" />}
                      <button
                        type="button"
                        onClick={() => markRead(item.id, !item.read)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-muted opacity-100 hover:bg-surface hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                      >
                        {item.read ? "Mark as unread" : "Mark as read"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
      <p className="mt-4 text-xs text-muted">
        Security alerts and legal account notices are always sent. Octify manages the wording of every notification.
      </p>
    </>
  );
}

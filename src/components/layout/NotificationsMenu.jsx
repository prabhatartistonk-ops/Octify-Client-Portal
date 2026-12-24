import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { dropdown } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { AnimatedPopover } from "../motion/Animated";
import { CategoryIcon } from "../../features/notifications/components/CategoryIcon";
import { useNotifications } from "../../features/notifications/hooks/useNotifications";
import { useNotificationStore } from "../../features/notifications/stores/useNotificationStore";
import { timeAgo } from "../../features/team/utils/team";

const LIMIT = 6;

// Bell in the top bar: the newest notifications in a small panel, with a link to the full list (PR-331).
export function NotificationsMenu({ buttonClassName }) {
  const items = useNotifications();
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef(null);
  const unread = items.filter((item) => !item.read);
  const recent = items.slice(0, LIMIT);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open) setNow(Date.now());
    setOpen((value) => !value);
  }

  function openItem(item) {
    markRead(item.id);
    setOpen(false);
    navigate(item.to && item.to !== "/notifications" ? item.to : "/notifications");
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Notifications, ${unread.length} unread`}
        className={buttonClassName}
      >
        <Bell className="size-[18px]" />
        {unread.length > 0 && (
          <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-background">
            {unread.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedPopover
            variants={dropdown()}
            role="dialog"
            aria-label="Notifications"
            className="absolute right-0 z-30 mt-2 flex w-[22rem] max-w-[calc(100vw-1.5rem)] flex-col max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:w-auto max-sm:max-w-none overflow-hidden rounded-xl border border-line bg-surface shadow-card"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="text-sm font-semibold">
                Notifications
                {unread.length > 0 && <span className="ml-1.5 text-muted">{unread.length} unread</span>}
              </p>
              <button
                type="button"
                disabled={!unread.length}
                onClick={() => markAllRead(unread.map((item) => item.id))}
                className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-brand-fg hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-40"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                Mark all read
              </button>
            </div>

            {recent.length === 0 ? (
              <div className="flex flex-col items-center gap-1.5 px-6 py-10 text-center">
                <Bell className="size-5 text-muted" aria-hidden="true" />
                <p className="text-sm font-semibold">No notifications yet</p>
                <p className="text-xs text-muted">New updates show up here as they happen.</p>
              </div>
            ) : (
              <ul className="max-h-96 scrollbar-none divide-y divide-line overflow-y-auto">
                {recent.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className={cn(
                        "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/60",
                        !item.read && "bg-brand-soft/30",
                      )}
                    >
                      <CategoryIcon category={item.category} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn("line-clamp-1 text-sm", item.read ? "text-ink-soft" : "font-semibold text-ink")}
                        >
                          {item.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-xs text-muted">{item.body}</span>
                        <span className="mt-1 block text-[11px] text-muted">{timeAgo(item.at, now)}</span>
                      </span>
                      {!item.read && (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="border-t border-line px-4 py-2.5 text-center text-sm font-semibold text-brand-fg hover:bg-surface-muted"
            >
              See all notifications
            </Link>
          </AnimatedPopover>
        )}
      </AnimatePresence>
    </div>
  );
}

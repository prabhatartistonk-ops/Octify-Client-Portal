import { TabIndicator } from "../../../../components/motion/TabIndicator";
import { cn } from "../../../../lib/utils";
import { VIEWS } from "./listViews";

export function ViewTabs({ view, counts, onChange }) {
  return (
    <nav
      aria-label="Views"
      className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4"
    >
      {VIEWS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          aria-pressed={view === item.id}
          className={cn(
            "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
            view === item.id ? "font-semibold text-ink" : "text-ink-soft hover:text-ink",
          )}
        >
          {view === item.id && <TabIndicator group="user-views" variant="pill" />}
          <item.icon className="size-4" aria-hidden="true" />
          {item.label}
          <span className={cn("tabular-nums", counts[item.id] ? "text-muted" : "text-muted/60")}>
            {counts[item.id]}
          </span>
          {item.id === "review" && counts.review > 0 && (
            <span className="absolute top-1.5 left-2 size-1.5 rounded-full bg-warning" aria-hidden="true" />
          )}
        </button>
      ))}
    </nav>
  );
}

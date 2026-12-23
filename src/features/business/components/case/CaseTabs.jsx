import { TabIndicator } from "../../../../components/motion/TabIndicator";
import { cn } from "../../../../lib/utils";

export function CaseTabs({ tabs, tab, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Case sections"
      className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((entry) => (
        <button
          key={entry.id}
          role="tab"
          type="button"
          aria-selected={tab === entry.id}
          onClick={() => onChange(entry.id)}
          className={cn(
            "relative -mb-px inline-flex shrink-0 items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
            tab === entry.id ? "text-ink" : "text-muted hover:text-ink",
          )}
        >
          {entry.label}
          {tab === entry.id && <TabIndicator group="business-case" />}
          {entry.count && (
            <span className="rounded-full bg-warning-soft px-1.5 text-xs text-warning tabular-nums">{entry.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

import { TabIndicator } from "../../../../components/motion/TabIndicator";
import { useT } from "../../../../hooks/useT";
import { cn } from "../../../../lib/utils";

export function SessionTabs({ tabs, tab, onChange }) {
  const t = useT();
  return (
    <div
      role="tablist"
      aria-label="Session sections"
      className="mb-6 flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((item) => (
        <button
          key={item.id}
          role="tab"
          type="button"
          aria-selected={tab === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "relative -mb-px shrink-0 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
            tab === item.id ? "text-ink" : "text-muted hover:text-ink",
          )}
        >
          {t(item.label)}
          {tab === item.id && <TabIndicator group="session" />}
        </button>
      ))}
    </div>
  );
}

import { LayoutGrid, Rows3 } from "lucide-react";
import { useT } from "../../hooks/useT";
import { cn } from "../../lib/utils";
import { useLayoutStore } from "../../stores/useLayoutStore";

export function ListViewToggle() {
  const cards = useLayoutStore((state) => state.listView === "cards");
  const toggleListView = useLayoutStore((state) => state.toggleListView);
  const t = useT();
  const label = t("Show lists as cards");

  return (
    <button
      type="button"
      role="switch"
      aria-checked={cards}
      aria-label={label}
      title={t(cards ? "Show lists as tables" : "Show lists as cards")}
      onClick={toggleListView}
      className="relative grid h-9 w-[4.5rem] shrink-0 grid-cols-2 items-center rounded-full border border-line bg-surface-muted p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-surface shadow-card transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          cards && "translate-x-full",
        )}
      />
      <Rows3
        className={cn("relative mx-auto size-4 transition-colors", cards ? "text-muted" : "text-ink")}
        aria-hidden="true"
      />
      <LayoutGrid
        className={cn("relative mx-auto size-4 transition-colors", cards ? "text-ink" : "text-muted")}
        aria-hidden="true"
      />
    </button>
  );
}

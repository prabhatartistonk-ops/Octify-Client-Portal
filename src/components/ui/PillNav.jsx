import { NavLink } from "react-router-dom";
import { cn } from "../../lib/utils";
import { TabIndicator } from "../motion/TabIndicator";
import { useT } from "../../hooks/useT";

export function PillNav({ tabs, label, group }) {
  const t = useT();
  return (
    <nav aria-label={label} className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "relative isolate flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              isActive ? "text-ink" : "text-muted hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <TabIndicator group={group} variant="pill" />}
              {t(tab.label)}
              {tab.count > 0 && (
                <span className="rounded-full bg-warning-soft px-1.5 text-xs font-semibold text-warning tabular-nums">
                  <span className="sr-only">, </span>
                  {tab.count}
                  <span className="sr-only"> waiting</span>
                </span>
              )}
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

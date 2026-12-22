import { NavLink } from "react-router-dom";
import { cn } from "../../../lib/utils";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { useT } from "../../../hooks/useT";

export function ReviewNav({ access }) {
  const t = useT();
  const tabs = [
    { to: "/review", label: "Review queue", end: true },
    { to: "/review/kyb", label: "Business reviews (KYB)" },
    access.canSeePerformance && { to: "/review/performance", label: "Reviewer performance" },
  ].filter(Boolean);
  return (
    <nav
      aria-label="Manual review sections"
      className="mb-5 flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "relative -mb-px shrink-0 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
              isActive ? "text-ink" : "text-muted hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              {t(tab.label)}
              {isActive && <TabIndicator group="review-sections" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/fraud/rules", label: "Fraud rules" },
  { to: "/fraud/blocklist", label: "Blocklist" },
  { to: "/fraud/allowlist", label: "Allowlist" },
  { to: "/fraud/risk", label: "Risk levels" },
  { to: "/fraud/activity", label: "Activity" },
];

// Pages of Fraud and risk (screen guide 9.1 to 9.4).
export function FraudNav() {
  const t = useT();
  return (
    <nav aria-label="Fraud and risk pages" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              "relative isolate shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              isActive ? "text-ink" : "text-muted hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <TabIndicator group="fraud-pages" variant="pill" />}
              <span className="relative">{t(tab.label)}</span>
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

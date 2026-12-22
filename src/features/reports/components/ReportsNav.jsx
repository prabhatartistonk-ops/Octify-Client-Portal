import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/reports/verification", label: "Verification" },
  { to: "/reports/journey", label: "Customer journey" },
  { to: "/reports/countries", label: "Countries and documents" },
  { to: "/reports/fraud", label: "Fraud and risk" },
  { to: "/reports/financial", label: "Financial", financial: true },
];

// Report pages (screen guide 12.7). Reports a role cannot open are not listed.
export function ReportsNav({ financial, operational }) {
  const t = useT();
  return (
    <nav aria-label="Report pages" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {TABS.filter((tab) => (tab.financial ? financial : operational)).map((tab) => (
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
              {isActive && <TabIndicator group="report-pages" variant="pill" />}
              {t(tab.label)}
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

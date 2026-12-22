import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/workflows", label: "Workflows", end: true },
  { to: "/workflows/video-kyc", label: "Video KYC bookings" },
];

// Sections of "Workflows and Video KYC Bookings" (PRD 61.2).
export function WorkflowNav() {
  const t = useT();
  return (
    <nav aria-label="Workflow sections" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto border-b border-line">
      {TABS.map((tab) => (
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
              {isActive && <TabIndicator group="workflow-sections" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

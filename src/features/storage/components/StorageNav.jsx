import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/storage/overview", label: "Overview" },
  { to: "/storage/connection", label: "Connection" },
  { to: "/storage/health", label: "Health" },
  { to: "/storage/migration", label: "Migration" },
  { to: "/storage/logs", label: "Access logs", logs: true },
  { to: "/storage/retention", label: "Retention" },
  { to: "/storage/requests", label: "Data requests", requests: true },
];

// Pages of Storage (screen guide 11). The same pages are listed under the menu item.
export function StorageNav({ canSeeLogs, canHandleRequests }) {
  const t = useT();
  return (
    <nav aria-label="Storage pages" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {TABS.filter((tab) => (!tab.logs || canSeeLogs) && (!tab.requests || canHandleRequests)).map((tab) => (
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
              {isActive && <TabIndicator group="storage-pages" variant="pill" />}
              {t(tab.label)}
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

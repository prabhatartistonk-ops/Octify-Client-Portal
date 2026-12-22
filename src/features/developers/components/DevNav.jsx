import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const DEV_TABS = [
  { to: "/developers/overview", label: "Overview" },
  { to: "/developers/keys", label: "API keys" },
  { to: "/developers/webhooks", label: "Webhooks" },
  { to: "/developers/logs", label: "Request logs" },
  { to: "/developers/sdks", label: "API & SDKs" },
  { to: "/developers/sandbox", label: "Sandbox" },
];

// Pages of Developer Tools (screen guide 10). The same pages are listed under the menu item.
export function DevNav() {
  const t = useT();
  return (
    <nav aria-label="Developer Tools pages" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {DEV_TABS.map((tab) => (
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
              {isActive && <TabIndicator group="developer-pages" variant="pill" />}
              {t(tab.label)}
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

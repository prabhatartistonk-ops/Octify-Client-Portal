import { NavLink } from "react-router-dom";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/verifications", label: "Sessions", end: true },
  { to: "/verifications/links", label: "Verification links" },
];

export function VerificationsNav() {
  const t = useT();
  return (
    <nav aria-label="Verifications sections" className="mb-6 flex gap-1 border-b border-line">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors",
              isActive ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink",
            )
          }
        >
          {t(tab.label)}
        </NavLink>
      ))}
    </nav>
  );
}

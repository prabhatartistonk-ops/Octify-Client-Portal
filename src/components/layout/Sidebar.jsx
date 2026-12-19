import { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { DEMO_COMPANY } from "../../lib/demoData";
import { NAV_ITEMS } from "../../lib/navigation";
import { canAccess } from "../../lib/permissions";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { Logo } from "../ui/Logo";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { WalletChip } from "./WalletChip";

// Menu items show only when the user's role allows them (PRD 61.2, PR-037).
// Items keep the PRD order; a heading starts each group that has at least one visible item.
function NavItems({ onNavigate }) {
  const role = useAuthStore((state) => state.user?.role);
  const items = NAV_ITEMS.filter((item) => canAccess(role, item.key));
  const groups = items.reduce((list, item) => {
    const last = list[list.length - 1];
    if (last && last.name === item.group) last.items.push(item);
    else list.push({ name: item.group, items: [item] });
    return list;
  }, []);

  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-0.5">
          <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{group.name}</p>
          {group.items.map(({ key, to, label, icon: Icon }) => (
            <NavLink
              key={key}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
                  isActive && "bg-brand-soft text-brand-fg hover:bg-brand-soft hover:text-brand-fg",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand-fg" aria-hidden="true" />
                  )}
                  <Icon
                    className={cn(
                      "size-4 shrink-0 text-muted transition-colors group-hover:text-ink",
                      isActive && "text-brand-fg group-hover:text-brand-fg",
                    )}
                    aria-hidden="true"
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

// Company name and onboarding status at the foot of the menu (PR-022).
function CompanyCard({ onNavigate }) {
  const ready = DEMO_COMPANY.onboardingStatus === "Production Active";
  return (
    <div className="border-t border-line p-3">
      <Link
        to={ready ? "/settings" : "/onboarding"}
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-fg">
          {DEMO_COMPANY.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-semibold text-ink">{DEMO_COMPANY.name}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <span className={cn("size-1.5 rounded-full", ready ? "bg-success" : "bg-warning")} aria-hidden="true" />
            {DEMO_COMPANY.onboardingStatus}
          </span>
        </span>
        {!ready && <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden="true" />}
      </Link>
    </div>
  );
}

// Solid background for both menus. Falls back to --surface if an older tokens.css has no --sidebar,
// so the drawer is never see-through.
const PANEL_BG = { backgroundColor: "var(--sidebar, var(--surface))" };

// Phone and tablet drawer: closes on Esc, locks page scroll while open.
function MobileDrawer({ onClose }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button
        className="absolute inset-0 bg-overlay backdrop-blur-sm"
        style={{ backgroundColor: "var(--overlay, rgb(0 0 0 / 0.6))" }}
        aria-label="Close menu"
        onClick={onClose}
      />
      <aside
        style={PANEL_BG}
        className="animate-fade-up relative flex h-full w-80 max-w-[85vw] flex-col border-r border-line text-ink shadow-2xl"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <Logo />
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-10 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Environment (phones) and wallet leave the top bar on small screens, so they live here. */}
        <div className="flex flex-col gap-3 border-b border-line px-4 py-4 empty:hidden">
          <div className="sm:hidden">
            <EnvironmentSwitch />
          </div>
          <WalletChip onNavigate={onClose} className="w-full justify-start" />
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-4 pb-6">
          <NavItems onNavigate={onClose} />
        </div>
        <CompanyCard onNavigate={onClose} />
      </aside>
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Desktop */}
      <aside
        style={PANEL_BG}
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line lg:flex"
      >
        <div className="flex h-16 shrink-0 items-center px-5">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto px-3 pt-2 pb-6">
          <NavItems />
        </div>
        <CompanyCard />
      </aside>

      {mobileOpen && <MobileDrawer onClose={onClose} />}
    </>
  );
}

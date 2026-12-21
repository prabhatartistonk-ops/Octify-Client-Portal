import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { AnimatePresence, m, useIsPresent } from "motion/react";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { DEMO_COMPANY } from "../../lib/demoData";
import { NAV_ITEMS } from "../../lib/navigation";
import { canAccess } from "../../lib/permissions";
import { drawerLeft, fade } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { AnimatedCollapse } from "../motion/Animated";
import { Logo } from "../ui/Logo";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { WalletChip } from "./WalletChip";

const itemClass =
  "group flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink";

function ItemIcon({ icon: Icon, active }) {
  return (
    <Icon
      className={cn("size-[18px] shrink-0 text-muted transition-colors group-hover:text-ink", active && "text-ink")}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}

/*
  A menu item with sub-pages: clicking it shows or hides them. It opens by itself while the user is on one of
  its pages.
*/
function NavGroupItem({ item, onNavigate }) {
  const { pathname } = useLocation();
  const inside = pathname.startsWith(item.to);
  const [open, setOpen] = useState(inside);
  const [wasInside, setWasInside] = useState(inside);
  if (inside !== wasInside) {
    setWasInside(inside);
    if (inside) setOpen(true);
  }
  const listId = `nav-${item.key}`;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className={cn(itemClass, "w-full text-left", inside && "text-ink")}
      >
        <ItemIcon icon={item.icon} active={inside} />
        <span className="flex-1">{item.label}</span>
        <ChevronDown
          className={cn("size-4 text-muted transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <AnimatedCollapse id={listId}>
            <ul className="mt-0.5 mb-1 ml-[1.3rem] flex flex-col gap-0.5 border-l border-line pl-3">
              {item.children.map((child) => (
                <li key={child.to}>
                  <NavLink
                    to={child.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "flex rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
                        isActive && "bg-surface-muted text-ink",
                      )
                    }
                  >
                    {child.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </AnimatedCollapse>
        )}
      </AnimatePresence>
    </div>
  );
}

// Menu items show only when the user's role allows them (PRD 61.2, PR-037), in PRD order.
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
    <nav aria-label="Main" className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-0.5">
          <p className="px-2.5 pb-1 text-[13px] text-muted">{group.name}</p>
          {group.items.map((item) =>
            item.children ? (
              <NavGroupItem key={item.key} item={item} onNavigate={onNavigate} />
            ) : (
              <NavLink
                key={item.key}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) => cn(itemClass, isActive && "bg-surface-muted text-ink")}
              >
                {({ isActive }) => (
                  <>
                    <ItemIcon icon={item.icon} active={isActive} />
                    {item.label}
                  </>
                )}
              </NavLink>
            ),
          )}
        </div>
      ))}
    </nav>
  );
}

// Company and onboarding status (PR-022), for roles that don't see the wallet.
function CompanyCard({ onNavigate }) {
  const status = useOnboardingStatus();
  const ready = status === "Production Active";
  const dot = ready ? "bg-success" : ["Rejected", "Suspended", "Closed"].includes(status) ? "bg-danger" : "bg-warning";
  return (
    <Link
      to={ready ? "/settings" : "/onboarding"}
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-line-strong"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-fg">
        {DEMO_COMPANY.name.slice(0, 2).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-sm font-semibold text-ink">{DEMO_COMPANY.name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
          <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
          {status}
        </span>
      </span>
      {!ready && <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden="true" />}
    </Link>
  );
}

// Phone and tablet drawer: closes on Esc, locks page scroll while open.
function MobileDrawer({ onClose }) {
  const present = useIsPresent();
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
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" inert={!present}>
      <m.button
        {...fade}
        className="absolute inset-0 bg-overlay backdrop-blur-sm"
        aria-label="Close menu"
        onClick={onClose}
      />
      <m.aside
        {...drawerLeft}
        className="relative flex h-full w-80 max-w-[85vw] flex-col border-r border-line bg-sidebar text-ink shadow-2xl"
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <Logo />
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-10 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-3 px-3 pb-3 empty:hidden">
          <div className="sm:hidden">
            <EnvironmentSwitch />
          </div>
          <WalletChip onNavigate={onClose} className="w-full justify-start" />
        </div>
        <div className="flex-1 [mask-image:linear-gradient(to_bottom,black_88%,transparent)] overflow-y-auto overscroll-contain px-2 pt-2 pb-6">
          <NavItems onNavigate={onClose} />
        </div>
        <div className="p-3">
          <CompanyCard onNavigate={onClose} />
        </div>
      </m.aside>
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      <aside className="print-hide relative hidden w-64 shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-sidebar lg:flex">
        <div className="flex h-14 shrink-0 items-center px-4">
          <Logo />
        </div>
        <div className="relative flex-1 [mask-image:linear-gradient(to_bottom,black_90%,transparent)] overflow-y-auto px-2 pt-1 pb-6">
          <NavItems />
        </div>
        <div className="p-2">
          <CompanyCard />
        </div>
      </aside>

      <AnimatePresence>{mobileOpen && <MobileDrawer onClose={onClose} />}</AnimatePresence>
    </>
  );
}

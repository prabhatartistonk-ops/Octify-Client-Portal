import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { AnimatePresence, m, useIsPresent } from "motion/react";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { DEMO_COMPANY } from "../../lib/demoData";
import { NAV_ITEMS } from "../../lib/navigation";
import { canAccess } from "../../lib/permissions";
import { drawerLeft, fade, flyout } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { AnimatedCollapse } from "../motion/Animated";
import { Logo, LogoMark } from "../ui/Logo";
import { useLayoutStore } from "../../stores/useLayoutStore";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { WalletChip } from "./WalletChip";
import { useT } from "../../hooks/useT";
import { useNavCounts } from "../../hooks/useNavCounts";

// The icon sits at the same spot whether the menu is wide or narrow, so closing the menu only slides
// the labels away; nothing jumps. Narrow menu: 64px wide, icon centre at 32px.
const itemClass =
  "group relative flex h-10 items-center gap-3 rounded-lg px-[15px] text-[15px] font-medium whitespace-nowrap text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink";

function ItemIcon({ icon: Icon, active }) {
  return (
    <Icon
      className={cn("size-[18px] shrink-0 text-muted transition-colors group-hover:text-ink", active && "text-ink")}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}

function Label({ collapsed, children, className }) {
  return (
    <span
      className={cn(
        "min-w-0 flex-1 truncate transition-opacity duration-200",
        collapsed && "pointer-events-none opacity-0",
        className,
      )}
    >
      {children}
    </span>
  );
}

// Name of a menu item beside the narrow menu, on hover or keyboard focus.
function RailTip({ tip }) {
  if (!tip) return null;
  return createPortal(
    <span
      role="tooltip"
      style={{ top: tip.rect.top + tip.rect.height / 2, left: tip.rect.right + 10 }}
      className="pointer-events-none fixed z-[60] -translate-y-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-background shadow-card"
    >
      {tip.label}
    </span>,
    document.body,
  );
}

// Sub-pages of a menu, opened beside the narrow menu.
function Flyout({ item, links, counts, rect, onClose, onNavigate }) {
  const t = useT();
  const ref = useRef(null);
  const present = useIsPresent();
  useEffect(() => {
    ref.current?.querySelector("a")?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose(true);
    };
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target) && !event.target.closest?.(`[data-flyout="${item.key}"]`)) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onClose);
    };
  }, [item.key, onClose]);
  const top = Math.max(8, Math.min(rect.top - 6, window.innerHeight - (links.length * 36 + 64)));
  return createPortal(
    <m.div
      ref={ref}
      {...flyout}
      inert={!present}
      style={{ ...flyout.style, top, left: rect.right + 10 }}
      className="fixed z-[60] w-60 rounded-xl border border-line bg-surface p-1.5 text-ink shadow-card"
    >
      <p className="px-2.5 pt-1.5 pb-1 text-xs font-semibold text-muted">{t(item.label)}</p>
      <ul className="flex flex-col gap-0.5">
        {links.map((child) => (
          <li key={child.to}>
            <NavLink
              to={child.to}
              onClick={() => {
                onClose();
                onNavigate?.();
              }}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
                  isActive && "bg-surface-muted text-ink",
                )
              }
            >
              <span className="min-w-0 flex-1 truncate">{t(child.label)}</span>
              <CountBadge value={counts[child.count]} />
            </NavLink>
          </li>
        ))}
      </ul>
    </m.div>,
    document.body,
  );
}

function CountBadge({ value }) {
  if (!(value > 0)) return null;
  return (
    <span className="rounded-full bg-warning-soft px-1.5 text-xs font-semibold text-warning tabular-nums">
      {value}
      <span className="sr-only"> waiting</span>
    </span>
  );
}

function NavGroupItem({ item, role, counts, open, collapsed, flyoutOpen, onToggle, onFlyout, tipProps, onNavigate }) {
  const t = useT();
  const children = item.children.filter((child) => !child.roles || child.roles.includes(role));
  const { pathname } = useLocation();
  const inside = pathname.startsWith(item.to);
  const listId = `nav-${item.key}`;
  const waiting = children.some((child) => counts[child.count] > 0);

  return (
    <div>
      <button
        type="button"
        data-flyout={item.key}
        aria-expanded={collapsed ? flyoutOpen : open}
        aria-controls={collapsed ? undefined : listId}
        aria-label={collapsed ? t(item.label) : undefined}
        onClick={(event) => (collapsed ? onFlyout(event.currentTarget) : onToggle())}
        {...(collapsed ? tipProps(t(item.label)) : {})}
        className={cn(
          itemClass,
          "w-full text-left",
          inside && "text-ink",
          collapsed && (inside || flyoutOpen) && "bg-surface-muted",
        )}
      >
        <ItemIcon icon={item.icon} active={inside} />
        {collapsed && waiting && (
          <span
            className="absolute top-2 left-7 size-2 rounded-full bg-warning ring-2 ring-sidebar"
            aria-hidden="true"
          />
        )}
        <Label collapsed={collapsed}>{t(item.label)}</Label>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted transition-[rotate,opacity] duration-200",
            open && "rotate-180",
            collapsed && "opacity-0",
          )}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && !collapsed && (
          <AnimatedCollapse id={listId}>
            <ul className="mt-0.5 mb-1 ml-[1.55rem] flex flex-col gap-0.5 border-l border-line pl-3">
              {children.map((child) => (
                <li key={child.to}>
                  <NavLink
                    to={child.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
                        isActive && "bg-surface-muted text-ink",
                      )
                    }
                  >
                    <span className="min-w-0 flex-1 truncate">{t(child.label)}</span>
                    <CountBadge value={counts[child.count]} />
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
function NavItems({ onNavigate, collapsed = false }) {
  const t = useT();
  const role = useAuthStore((state) => state.user?.role);
  const counts = useNavCounts();
  const { pathname } = useLocation();
  const items = NAV_ITEMS.filter((item) => canAccess(role, item.key));
  // One menu with sub-pages is open at a time. Going to a page inside another menu opens that one instead.
  const current = items.find((item) => item.children && pathname.startsWith(item.to))?.key ?? null;
  const [openKey, setOpenKey] = useState(current);
  const [lastCurrent, setLastCurrent] = useState(current);
  const [tip, setTip] = useState(null);
  const [flyout, setFlyout] = useState(null);
  if (current !== lastCurrent) {
    setLastCurrent(current);
    if (current) setOpenKey(current);
  }
  if (!collapsed && (tip || flyout)) {
    setTip(null);
    setFlyout(null);
  }
  const closeFlyout = useCallback((returnFocus) => {
    setFlyout((open) => {
      if (returnFocus) document.querySelector(`[data-flyout="${open?.key}"]`)?.focus();
      return null;
    });
  }, []);
  const tipProps = (label) => ({
    onMouseEnter: (event) => setTip({ label, rect: event.currentTarget.getBoundingClientRect() }),
    onFocus: (event) => setTip({ label, rect: event.currentTarget.getBoundingClientRect() }),
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  });
  const groups = items.reduce((list, item) => {
    const last = list[list.length - 1];
    if (last && last.name === item.group) last.items.push(item);
    else list.push({ name: item.group, items: [item] });
    return list;
  }, []);
  const flyoutItem = flyout && items.find((item) => item.key === flyout.key);

  return (
    <nav aria-label="Main" className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-0.5">
          <p className="relative h-6 px-[15px] text-[13px] whitespace-nowrap text-muted">
            <span className={cn("transition-opacity duration-200", collapsed && "opacity-0")}>{t(group.name)}</span>
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-2.5 left-3 h-px w-6 bg-line transition-opacity duration-200",
                !collapsed && "opacity-0",
              )}
            />
          </p>
          {group.items.map((item) =>
            item.children ? (
              <NavGroupItem
                key={item.key}
                item={item}
                role={role}
                counts={counts}
                open={openKey === item.key}
                collapsed={collapsed}
                flyoutOpen={flyout?.key === item.key}
                onToggle={() => setOpenKey((key) => (key === item.key ? null : item.key))}
                onFlyout={(button) => {
                  setTip(null);
                  setFlyout((open) =>
                    open?.key === item.key ? null : { key: item.key, rect: button.getBoundingClientRect() },
                  );
                }}
                tipProps={tipProps}
                onNavigate={onNavigate}
              />
            ) : (
              <NavLink
                key={item.key}
                to={item.to}
                onClick={onNavigate}
                aria-label={collapsed ? t(item.label) : undefined}
                {...(collapsed ? tipProps(t(item.label)) : {})}
                className={({ isActive }) => cn(itemClass, isActive && "bg-surface-muted text-ink")}
              >
                {({ isActive }) => (
                  <>
                    <ItemIcon icon={item.icon} active={isActive} />
                    <Label collapsed={collapsed}>{t(item.label)}</Label>
                  </>
                )}
              </NavLink>
            ),
          )}
        </div>
      ))}
      <RailTip tip={collapsed && !flyout ? tip : null} />
      <AnimatePresence>
        {collapsed && flyoutItem && (
          <Flyout
            key={flyoutItem.key}
            item={flyoutItem}
            links={flyoutItem.children.filter((child) => !child.roles || child.roles.includes(role))}
            counts={counts}
            rect={flyout.rect}
            onClose={closeFlyout}
            onNavigate={onNavigate}
          />
        )}
      </AnimatePresence>
    </nav>
  );
}

// Company and onboarding status (PR-022), for roles that don't see the wallet.
function CompanyCard({ onNavigate, collapsed = false }) {
  const status = useOnboardingStatus();
  const ready = status === "Production Active";
  const dot = ready ? "bg-success" : ["Rejected", "Suspended", "Closed"].includes(status) ? "bg-danger" : "bg-warning";
  const [tip, setTip] = useState(null);
  const show = (event) =>
    setTip({ label: `${DEMO_COMPANY.name} · ${status}`, rect: event.currentTarget.getBoundingClientRect() });
  return (
    <Link
      to={ready ? "/settings" : "/onboarding"}
      onClick={onNavigate}
      aria-label={collapsed ? `${DEMO_COMPANY.name}, ${status}` : undefined}
      {...(collapsed
        ? { onMouseEnter: show, onFocus: show, onMouseLeave: () => setTip(null), onBlur: () => setTip(null) }
        : {})}
      className={cn(
        "flex items-center gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-[5px] whitespace-nowrap transition-colors hover:border-line-strong",
        !collapsed && "p-3",
      )}
    >
      <span className="relative grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-fg">
        {DEMO_COMPANY.name.slice(0, 2).toUpperCase()}
        {collapsed && (
          <span
            className={cn("absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-surface", dot)}
            aria-hidden="true"
          />
        )}
      </span>
      <span className={cn("min-w-0 flex-1 leading-tight transition-opacity duration-200", collapsed && "opacity-0")}>
        <span className="block truncate text-sm font-semibold text-ink">{DEMO_COMPANY.name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
          <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
          {status}
        </span>
      </span>
      {!ready && !collapsed && <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden="true" />}
      <RailTip tip={collapsed ? tip : null} />
    </Link>
  );
}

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
        <div className="flex-1 [mask-image:linear-gradient(to_bottom,black_88%,transparent)] scrollbar-none overflow-y-auto overscroll-contain px-2 pt-2 pb-6">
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
  const collapsed = useLayoutStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useLayoutStore((state) => state.toggleSidebar);
  const t = useT();
  return (
    <>
      <aside
        className={cn(
          "print-hide relative hidden shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-sidebar transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex",
          collapsed ? "w-16" : "w-72",
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 pr-2 pl-[17px]">
          {collapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={t("Expand menu")}
              title={t("Expand menu")}
              className="group -ml-1 grid size-9 place-items-center rounded-lg hover:bg-surface-muted"
            >
              <LogoMark className="group-hover:hidden group-focus-visible:hidden" />
              <PanelLeftOpen
                className="hidden size-5 text-ink-soft group-hover:block group-focus-visible:block"
                aria-hidden="true"
              />
            </button>
          ) : (
            <>
              <Logo className="whitespace-nowrap" />
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={t("Collapse menu")}
                title={t("Collapse menu")}
                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-ink"
              >
                <PanelLeftClose className="size-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        <div className="relative flex-1 [mask-image:linear-gradient(to_bottom,black_90%,transparent)] scrollbar-none overflow-x-hidden overflow-y-auto px-2 pt-1 pb-6">
          <NavItems collapsed={collapsed} />
        </div>
        <div className="p-2">
          <CompanyCard collapsed={collapsed} />
        </div>
      </aside>

      <AnimatePresence>{mobileOpen && <MobileDrawer onClose={onClose} />}</AnimatePresence>
    </>
  );
}

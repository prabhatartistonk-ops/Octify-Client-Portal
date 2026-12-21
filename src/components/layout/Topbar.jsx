import { Link } from "react-router-dom";
import { Bell, Menu, Moon, Sun } from "lucide-react";
import { DEMO_UNREAD_NOTIFICATIONS } from "../../lib/demoData";
import { useThemeStore } from "../../stores/useThemeStore";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { UserMenu } from "./UserMenu";
import { WalletChip } from "./WalletChip";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

/*
  Top bar. What shows depends on the screen width, so nothing overlaps:
  - phone (< 640px): menu, workspace, notifications, avatar.
    Environment and wallet move into the menu drawer; theme moves into the user menu.
  - tablet (640px+): adds the environment switch and theme button.
  - laptop (1024px+): adds the wallet balance.
*/
export function Topbar({ onOpenMenu }) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const iconButton =
    "relative grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-muted hover:text-ink";
  return (
    <header className="print-hide sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-background px-3 sm:gap-3 sm:px-5 lg:static">
      <button onClick={onOpenMenu} aria-label="Open menu" className={`${iconButton} lg:hidden`}>
        <Menu className="size-5" />
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <WorkspaceSwitcher className="w-fit max-w-52 min-w-0" />
        <div className="hidden shrink-0 sm:block">
          <EnvironmentSwitch />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <WalletChip className="hidden lg:inline-flex" />
        <Link
          to="/notifications"
          aria-label={`Notifications, ${DEMO_UNREAD_NOTIFICATIONS} unread`}
          className={iconButton}
        >
          <Bell className="size-[18px]" />
          {DEMO_UNREAD_NOTIFICATIONS > 0 && (
            <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-background">
              {DEMO_UNREAD_NOTIFICATIONS}
            </span>
          )}
        </Link>
        <button
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          className={`${iconButton} hidden sm:grid`}
        >
          {theme === "light" ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        </button>
        <UserMenu />
      </div>
    </header>
  );
}

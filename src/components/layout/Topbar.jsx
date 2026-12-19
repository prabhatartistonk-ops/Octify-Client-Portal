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
  - laptop (1024px+): adds the wallet balance; wide (1280px+) adds the user's name.
*/
export function Topbar({ onOpenMenu }) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <button
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-soft hover:bg-surface-muted hover:text-ink lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <WorkspaceSwitcher className="w-full max-w-52 min-w-0" />
          <div className="hidden shrink-0 sm:block">
            <EnvironmentSwitch />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <WalletChip className="hidden lg:inline-flex" />

          <Link
            to="/notifications"
            aria-label={`Notifications, ${DEMO_UNREAD_NOTIFICATIONS} unread`}
            className="relative grid size-10 place-items-center rounded-lg text-ink-soft hover:bg-surface-muted hover:text-ink"
          >
            <Bell className="size-5" />
            {DEMO_UNREAD_NOTIFICATIONS > 0 && (
              <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-background">
                {DEMO_UNREAD_NOTIFICATIONS}
              </span>
            )}
          </Link>

          <button
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className="hidden size-10 place-items-center rounded-lg text-ink-soft hover:bg-surface-muted hover:text-ink sm:grid"
          >
            {theme === "light" ? <Moon className="size-5" /> : <Sun className="size-5" />}
          </button>

          <UserMenu />
        </div>
      </div>
    </header>
  );
}

import { Link } from "react-router-dom";
import { Bell, LayoutGrid, Menu, Moon, Rows3, Sun } from "lucide-react";
import { useThemeStore } from "../../stores/useThemeStore";
import { useLayoutStore } from "../../stores/useLayoutStore";
import { useT } from "../../hooks/useT";
import { useUnreadCount } from "../../features/notifications/hooks/useNotifications";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { UserMenu } from "./UserMenu";
import { WalletChip } from "./WalletChip";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

export function Topbar({ onOpenMenu }) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const unread = useUnreadCount();
  const listView = useLayoutStore((state) => state.listView);
  const toggleListView = useLayoutStore((state) => state.toggleListView);
  const t = useT();
  const cards = listView === "cards";
  const viewLabel = t(cards ? "Show lists as tables" : "Show lists as cards");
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
        <Link to="/notifications" aria-label={`Notifications, ${unread} unread`} className={iconButton}>
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-background">
              {unread}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={toggleListView}
          aria-pressed={cards}
          aria-label={viewLabel}
          title={viewLabel}
          className={iconButton}
        >
          {cards ? <Rows3 className="size-[18px]" /> : <LayoutGrid className="size-[18px]" />}
        </button>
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

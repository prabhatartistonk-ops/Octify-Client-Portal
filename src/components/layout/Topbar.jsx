import { Menu } from "lucide-react";
import { ListViewToggle } from "./ListViewToggle";
import { EnvironmentSwitch } from "./EnvironmentSwitch";
import { NotificationsMenu } from "./NotificationsMenu";
import { GlobalSearch } from "./search/GlobalSearch";
import { ThemeMenu } from "./ThemeMenu";
import { UserMenu } from "./UserMenu";
import { WalletChip } from "./WalletChip";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

export function Topbar({ onOpenMenu }) {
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
        <GlobalSearch />
        <WalletChip className="hidden lg:inline-flex" />
        <NotificationsMenu buttonClassName={iconButton} />
        <ListViewToggle />
        <ThemeMenu buttonClassName={iconButton} />
        <UserMenu />
      </div>
    </header>
  );
}

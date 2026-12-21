import { Link, NavLink } from "react-router-dom";
import { LifeBuoy, Moon, Plus, Sun } from "lucide-react";
import { DEMO_WORKSPACES } from "../../lib/demoData";
import { canAccess } from "../../lib/permissions";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useThemeStore } from "../../stores/useThemeStore";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";
import { LogoMark } from "../ui/Logo";

const TILE_TONES = ["border-chart-3 text-chart-3", "border-chart-2 text-chart-2", "border-chart-1 text-chart-1"];

const initialsOf = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function RailButton({ label, children, className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-ink",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// Narrow strip on large screens: workspaces to switch between (PR-029, PR-031) and a few global controls.
export function Rail() {
  const role = useAuthStore((state) => state.user?.role);
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <nav aria-label="Workspaces" className="hidden w-14 shrink-0 flex-col items-center gap-2 py-2 lg:flex">
      <Link to="/dashboard" aria-label="Octify home" className="grid size-10 place-items-center">
        <LogoMark className="size-8" />
      </Link>
      <span className="my-1 h-px w-8 bg-line" aria-hidden="true" />

      <ul className="flex flex-col items-center gap-2">
        {DEMO_WORKSPACES.map((workspace, index) => {
          const active = workspace.id === workspaceId;
          return (
            <li key={workspace.id}>
              <button
                type="button"
                onClick={() => setWorkspace(workspace.id)}
                aria-label={`Workspace: ${workspace.name}`}
                aria-current={active ? "true" : undefined}
                title={workspace.name}
                className={cn(
                  "grid size-10 place-items-center rounded-xl border bg-surface text-xs font-bold transition-colors",
                  active ? TILE_TONES[index % TILE_TONES.length] : "border-line text-muted hover:text-ink",
                  active && "border-2",
                )}
              >
                {initialsOf(workspace.name)}
              </button>
            </li>
          );
        })}
      </ul>

      {canAccess(role, "workspaces") && (
        <NavLink
          to="/workspaces"
          aria-label="Manage workspaces"
          title="Manage workspaces"
          className="grid size-10 place-items-center rounded-xl border border-dashed border-line-strong text-muted hover:text-ink"
        >
          <Plus className="size-4" />
        </NavLink>
      )}

      <div className="mt-auto flex flex-col items-center gap-1">
        <RailButton label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={toggleTheme}>
          {theme === "light" ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        </RailButton>
        <Link
          to="/support"
          aria-label="Support"
          title="Support"
          className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <LifeBuoy className="size-[18px]" />
        </Link>
      </div>
    </nav>
  );
}

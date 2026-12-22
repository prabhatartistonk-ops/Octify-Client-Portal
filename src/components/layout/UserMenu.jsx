import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ROLES } from "../../lib/permissions";
import { dropdown } from "../../lib/motion";
import { AnimatedPopover } from "../motion/Animated";
import { SelectBase } from "../ui/Select";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useThemeStore } from "../../stores/useThemeStore";
import { useT } from "../../hooks/useT";

const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: role }));

export function UserMenu() {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const setRole = useAuthStore((state) => state.setRole);
  const navigate = useNavigate();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const roleLabelId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu, ${user.name}`}
        className="flex items-center gap-2 rounded-full p-1 hover:bg-surface-muted 2xl:px-1.5"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-on-brand">
          {initials}
        </span>
        <span className="hidden max-w-36 text-left leading-tight 2xl:block">
          <span className="block truncate text-sm font-medium whitespace-nowrap">{user.name}</span>
          <span className="block truncate text-xs text-muted">{user.role}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted sm:block" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedPopover
            variants={dropdown()}
            role="menu"
            className="absolute right-0 z-30 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-line bg-surface p-2 shadow-card"
          >
            <div className="px-2 py-1.5">
              <p className="font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
            <div className="my-1 border-t border-line" />
            <div className="px-2 py-1.5">
              <span id={roleLabelId} className="text-xs text-muted">
                Preview as role (UI only)
              </span>
              <SelectBase
                aria-labelledby={roleLabelId}
                size="sm"
                options={ROLE_OPTIONS}
                value={user.role}
                onChange={setRole}
                className="mt-1"
              />
            </div>
            <div className="my-1 border-t border-line" />
            <Link
              role="menuitem"
              to="/settings/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-surface-muted"
            >
              <UserRound className="size-4 text-muted" aria-hidden="true" />
              {t("My profile")}
            </Link>
            {/* On phones the theme button lives here, to keep the top bar short. */}
            <button
              role="menuitem"
              onClick={toggleTheme}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-surface-muted sm:hidden"
            >
              {theme === "light" ? (
                <Moon className="size-4 text-muted" aria-hidden="true" />
              ) : (
                <Sun className="size-4 text-muted" aria-hidden="true" />
              )}
              {t(theme === "light" ? "Dark mode" : "Light mode")}
            </button>
            <button
              role="menuitem"
              onClick={() => {
                signOut();
                navigate("/login");
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-danger hover:bg-danger-soft"
            >
              <LogOut className="size-4" aria-hidden="true" />
              {t("Sign out")}
            </button>
          </AnimatedPopover>
        )}
      </AnimatePresence>
    </div>
  );
}

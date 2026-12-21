import { useEffect, useId, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { dropdown } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { AnimatedPopover } from "../motion/Animated";

/*
  "More actions" menu for a row or a page header. items: { label, icon, onSelect, danger, hidden }.
  Closes on Esc, outside click or after a choice. Arrow keys move between items.
*/
export function ActionMenu({ items, label = "More actions", align = "right", trigger }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const menuId = useId();
  const visible = items.filter((item) => !item.hidden);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onMenuKey(event) {
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "ArrowDown") buttons[(index + 1) % buttons.length]?.focus();
    if (event.key === "ArrowUp") buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") event.preventDefault();
  }

  if (!visible.length) return null;
  return (
    <div ref={ref} className="relative" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          trigger
            ? "inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            : "grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-ink",
        )}
      >
        {trigger ?? <MoreHorizontal className="size-4" />}
      </button>
      <AnimatePresence>
        {open && (
          <AnimatedPopover
            variants={dropdown()}
            id={menuId}
            role="menu"
            onKeyDown={onMenuKey}
            className={cn(
              "absolute z-40 mt-1.5 w-56 rounded-xl border border-line bg-surface p-1 shadow-card",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            {visible.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-surface-muted focus:bg-surface-muted focus:outline-none",
                  item.danger ? "text-danger" : "text-ink",
                )}
              >
                {item.icon && <item.icon className="size-4 shrink-0" aria-hidden="true" />}
                {item.label}
              </button>
            ))}
          </AnimatedPopover>
        )}
      </AnimatePresence>
    </div>
  );
}

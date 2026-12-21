import { m } from "motion/react";
import { cn } from "../../lib/utils";
import { tabIndicator } from "../../lib/motion";

/*
  The marker under the active tab. It glides to the next tab instead of jumping.
  `group` must be unique for each tab list on a page. variant "line" = underline, "pill" = background.
*/
export function TabIndicator({ group, variant = "line" }) {
  return (
    <m.span
      layoutId={`tab-${group}`}
      transition={tabIndicator}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute",
        variant === "line"
          ? "inset-x-0 -bottom-px h-0.5 rounded-full bg-brand"
          : "inset-0 -z-10 rounded-lg bg-surface-muted",
      )}
    />
  );
}

import { m, useIsPresent } from "motion/react";
import { cn } from "../../lib/utils";
import { collapse, tabContent } from "../../lib/motion";

/*
  A new page: its sections rise in one after another (CSS in styles/index.css, .page-enter).
  Pure CSS so it costs nothing while the page renders. Give it a key that changes with the page.
*/
export function AnimatedPage({ children, className, style }) {
  return (
    <div className={cn("page-enter", className)} style={style}>
      {children}
    </div>
  );
}

// Content of the selected tab. Give it the tab as key.
export function AnimatedTabPanel({ children, className, ...props }) {
  return (
    <m.div role="tabpanel" {...tabContent} className={className} {...props}>
      {children}
    </m.div>
  );
}

/*
  Opens and closes by height. Use inside <AnimatePresence initial={false}>.
  While closing it's inert, so hidden links can't be reached with the keyboard.
*/
export function AnimatedCollapse({ children, className, ...props }) {
  const present = useIsPresent();
  return (
    <m.div {...collapse} className="overflow-hidden" inert={!present} {...props}>
      <div className={className}>{children}</div>
    </m.div>
  );
}

// A floating menu (select list, user menu). Inert while it closes.
export function AnimatedPopover({ variants, children, className, ...props }) {
  const present = useIsPresent();
  return (
    <m.div {...variants} className={className} inert={!present} {...props}>
      {children}
    </m.div>
  );
}

import { m, useIsPresent } from "motion/react";
import { cn } from "../../lib/utils";
import { collapse, tabContent } from "../../lib/motion";

export function AnimatedPage({ children, className, style }) {
  return (
    <div className={cn("page-enter", className)} style={style}>
      {children}
    </div>
  );
}

export function AnimatedTabPanel({ children, className, ...props }) {
  return (
    <m.div role="tabpanel" {...tabContent} className={className} {...props}>
      {children}
    </m.div>
  );
}

export function AnimatedCollapse({ children, className, ...props }) {
  const present = useIsPresent();
  return (
    <m.div {...collapse} className="overflow-hidden" inert={!present} {...props}>
      <div className={className}>{children}</div>
    </m.div>
  );
}

export function AnimatedPopover({ variants, children, className, ...props }) {
  const present = useIsPresent();
  return (
    <m.div {...variants} className={className} inert={!present} {...props}>
      {children}
    </m.div>
  );
}

import { cn } from "../../lib/utils";

export function Card({ children, className, ...props }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-surface shadow-card", className)} {...props}>
      {children}
    </section>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-line px-6 py-4", className)}>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ children, className }) {
  return <div className={cn("px-6 py-5", className)}>{children}</div>;
}

export function CardFooter({ children, className }) {
  return (
    <div className={cn("flex items-center justify-end gap-2 border-t border-line px-6 py-4", className)}>
      {children}
    </div>
  );
}

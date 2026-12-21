import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "../../lib/utils";

const TONES = {
  info: { box: "border-info/25 bg-info-soft text-info", icon: Info },
  success: { box: "border-success/25 bg-success-soft text-success", icon: CircleCheck },
  warning: { box: "border-warning/25 bg-warning-soft text-warning", icon: TriangleAlert },
  danger: { box: "border-danger/25 bg-danger-soft text-danger", icon: CircleAlert },
};

// Inline message. Errors are announced to screen readers (role="alert").
export function Alert({ tone = "info", title, children, action, className }) {
  const { box, icon: Icon } = TONES[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex animate-fade-in items-start gap-3 rounded-xl border px-4 py-3 text-sm", box, className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn("text-ink-soft", title && "mt-0.5")}>{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

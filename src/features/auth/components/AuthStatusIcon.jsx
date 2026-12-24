import { cn } from "../../../lib/utils";

const TONES = {
  brand: "bg-brand-soft text-brand-fg",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function AuthStatusIcon({ icon: Icon, tone = "brand" }) {
  return (
    <span className={cn("mb-5 grid size-14 place-items-center rounded-2xl short:mb-3 short:size-11", TONES[tone])}>
      <Icon className="size-7 short:size-6" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}

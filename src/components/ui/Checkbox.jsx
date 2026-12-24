import { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export function Checkbox({ label, error, className, id, ...props }) {
  const autoId = useId();
  const checkboxId = id ?? autoId;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={checkboxId} className="flex cursor-pointer items-start gap-3 text-sm text-ink-soft">
        <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
          <input
            id={checkboxId}
            type="checkbox"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${checkboxId}-error` : undefined}
            className="peer size-5 cursor-pointer appearance-none rounded-md border border-line-strong bg-surface transition-colors checked:border-brand checked:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg aria-invalid:border-danger"
            {...props}
          />
          <Check
            className="pointer-events-none absolute size-3.5 text-on-brand opacity-0 peer-checked:opacity-100"
            strokeWidth={3}
            aria-hidden="true"
          />
        </span>
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${checkboxId}-error`} className="pl-8 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

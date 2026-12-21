import { useId } from "react";
import { cn } from "../../lib/utils";
import { describedBy } from "./fieldStyles";
import { Field } from "./Input";

export function Textarea({ label, hint, error, required, maxLength, value = "", className, id, rows = 4, ...props }) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const counter = maxLength ? `${value.length}/${maxLength}` : null;
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      id={textareaId}
      labelAction={counter && <span className="text-xs text-muted tabular-nums">{counter}</span>}
    >
      <textarea
        id={textareaId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy(textareaId, { error, hint })}
        className={cn(
          "w-full resize-y rounded-xl border border-line-strong bg-(--field-bg) px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted hover:border-ink/25 focus:border-(--field-focus) focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger",
          className,
        )}
        {...props}
      />
    </Field>
  );
}

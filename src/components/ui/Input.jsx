import { useId } from "react";
import { cn } from "../../lib/utils";
import { describedBy, fieldClass } from "./fieldStyles";

// Label, hint and error wrapper shared by every form control.
// labelAction: an optional link or button shown at the right of the label.
export function Field({ label, labelAction, hint, error, required, children, id }) {
  return (
    <div className="flex flex-col gap-1.5">
      {(label || labelAction) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={id} className="text-sm font-medium text-ink">
              {label}
              {required && (
                <span className="text-danger" aria-hidden="true">
                  {" "}
                  {/* * */}
                </span>
              )}
            </label>
          )}
          {labelAction}
        </div>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function Input({
  label,
  labelAction,
  hint,
  error,
  required,
  startAdornment,
  endAdornment,
  className,
  id,
  ...props
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field label={label} labelAction={labelAction} hint={hint} error={error} required={required} id={inputId}>
      <div className="relative">
        {startAdornment && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
            {startAdornment}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy(inputId, { error, hint })}
          className={cn(fieldClass, startAdornment && "pl-10", endAdornment && "pr-11", className)}
          {...props}
        />
        {endAdornment && <span className="absolute inset-y-0 right-1.5 flex items-center">{endAdornment}</span>}
      </div>
    </Field>
  );
}

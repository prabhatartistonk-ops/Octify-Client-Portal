import { useId } from "react";
import { m } from "motion/react";
import { tabIndicator } from "../../../../lib/motion";
import { cn } from "../../../../lib/utils";

export function Section({ title, description, action, children, className }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-surface", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {action}
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

// On/off switch with a label and an optional line of help.
export function Switch({ label, hint, checked, onChange, disabled }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className={cn("min-w-0", disabled ? "text-muted" : "cursor-pointer")}>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-brand" : "bg-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200",
            checked && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}

// Pick one of a few options. The highlight glides between them.
export function Segmented({ label, options, value, onChange, disabled, group }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-full border border-line bg-surface-muted/60 p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled || option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative isolate h-8 rounded-full px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              active ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {active && (
              <m.span
                layoutId={`seg-${group}`}
                transition={tabIndicator}
                className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm"
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// Whole numbers or decimals within limits, with the limit shown underneath.
export function NumberField({ label, value, onChange, min, max, step = 1, unit, hint, disabled, error }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value ?? ""}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))}
          className={cn(
            "h-10 w-28 rounded-xl border bg-(--field-bg) px-3 text-sm text-ink tabular-nums transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60",
            error ? "border-danger" : "border-line-strong",
          )}
        />
        {unit && <span className="text-sm text-muted">{unit}</span>}
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

// A group of checkboxes for picking several values.
export function CheckGroup({ label, options, values, onChange, disabled, columns = 2 }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className={cn("mt-2 grid gap-2", columns === 2 && "sm:grid-cols-2")}>
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={values.includes(option)}
              onChange={(event) =>
                onChange(event.target.checked ? [...values, option] : values.filter((item) => item !== option))
              }
              className="size-4 accent-brand"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Fixed behaviour set by the platform, shown so builders know what the customer gets. Not editable.
export function FixedRules({ title, items }) {
  return (
    <div className="rounded-xl bg-surface-muted/60 px-3.5 py-3">
      <p className="text-xs font-semibold text-ink-soft">{title}</p>
      <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-4 text-xs text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

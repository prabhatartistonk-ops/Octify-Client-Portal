// Shared classes and helpers for form controls (Input, Select, PasswordInput ...).
export const fieldClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-sm text-ink transition-colors placeholder:text-muted hover:border-ink/25 focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger aria-invalid:focus:ring-danger/15";

// Returns the aria-describedby value for a control inside <Field>.
export function describedBy(id, { error, hint }) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

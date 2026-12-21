// Shared classes and helpers for form controls (Input, Select, PasswordInput ...).
export const fieldClass =
  "h-(--field-h) w-full rounded-(--field-radius) border border-line-strong bg-(--field-bg) px-3.5 text-(length:--field-font) text-ink transition-colors placeholder:text-muted hover:border-ink/25 focus:border-(--field-focus) focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger";

// Returns the aria-describedby value for a control inside <Field>.
export function describedBy(id, { error, hint }) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

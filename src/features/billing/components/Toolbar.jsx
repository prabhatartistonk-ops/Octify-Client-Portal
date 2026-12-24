import { RotateCcw, Search } from "lucide-react";

// Search box and reset link used above billing tables.
export function SearchBox({ value, onChange, placeholder, label }) {
  return (
    <label className="relative w-full sm:ml-auto sm:w-60">
      <span className="sr-only">{label}</span>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
      />
    </label>
  );
}

export function ResetButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      Reset
    </button>
  );
}

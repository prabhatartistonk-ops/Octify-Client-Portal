import { cn } from "../../lib/utils";

// Placeholder mark until the official Octify logo files are shared.
// inverted: white mark for use on a brand-coloured background.
export function Logo({ className, inverted = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path
          className={inverted ? "fill-on-brand" : "fill-brand"}
          d="M10.6 2h10.8L30 10.6v10.8L21.4 30H10.6L2 21.4V10.6z"
        />
        <circle
          cx="16"
          cy="16"
          r="6"
          fill="none"
          strokeWidth="3"
          className={inverted ? "stroke-brand" : "stroke-on-brand"}
        />
      </svg>
      <span className="text-lg font-semibold tracking-tight">Octify</span>
    </span>
  );
}

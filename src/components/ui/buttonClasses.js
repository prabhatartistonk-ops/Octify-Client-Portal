import { cn } from "../../lib/utils";

export const VARIANTS = {
  primary: "bg-brand text-on-brand shadow-[0_8px_24px_-10px_var(--brand-glow)] hover:bg-brand-hover",
  secondary: "bg-surface-muted text-ink hover:bg-line",
  outline: "border border-line-strong bg-surface text-ink hover:border-ink/30 hover:bg-surface-muted",
  ghost: "text-ink hover:bg-surface-muted",
  danger: "bg-danger text-white hover:opacity-90",
  link: "h-auto rounded-md px-0 text-brand-fg underline-offset-4 hover:underline",
};

const SIZES = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-(--button-h-lg) px-6 text-(length:--button-font-lg)",
  icon: "size-10",
};

// Use for links that should look like buttons: <Link className={buttonClasses()} />
export function buttonClasses({ variant = "primary", size = "md", fullWidth = false, className } = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-[color,background-color,border-color,opacity,scale] duration-200 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    variant !== "link" && SIZES[size],
    VARIANTS[variant],
    fullWidth && "w-full",
    className,
  );
}

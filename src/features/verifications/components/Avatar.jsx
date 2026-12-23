import { UserRound } from "lucide-react";
import { cn } from "../../../lib/utils";

const TONES = [
  "bg-chart-1/20 text-chart-1",
  "bg-chart-2/20 text-chart-2",
  "bg-chart-3/20 text-chart-3",
  "bg-chart-4/20 text-chart-4",
];

const initialsOf = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const SIZES = { md: "size-10 text-sm", card: "size-12 text-base", lg: "size-16 text-lg" };

// Customer initials with the document country. No photo: images need their own permission (PR-037).
export function Avatar({ name, country, size = "md" }) {
  const known = name && name !== "—";
  const tone = known
    ? TONES[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TONES.length]
    : "bg-surface-muted text-muted";
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center rounded-full font-semibold", tone, SIZES[size])}
    >
      {known ? initialsOf(name) : <UserRound className="size-4" aria-hidden="true" />}
      {country && (
        <span className="absolute -right-1 -bottom-1 rounded bg-surface px-1 font-mono text-[9px] leading-4 font-semibold text-ink-soft ring-1 ring-line">
          {country}
        </span>
      )}
    </span>
  );
}

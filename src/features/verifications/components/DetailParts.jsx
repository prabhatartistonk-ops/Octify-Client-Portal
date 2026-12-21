import { ImageIcon, Lock } from "lucide-react";
import { cn } from "../../../lib/utils";

// Small building blocks shared by the session detail and the review screen.
export function Facts({ items, columns = 2 }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3.5", columns === 2 && "sm:grid-cols-2")}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 text-sm break-words text-ink">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Locked({ text }) {
  return (
    <p className="flex items-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
      <Lock className="size-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}

export function ImageTile({ label, icon: Icon = ImageIcon }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="grid aspect-[3/2] place-items-center rounded-xl border border-line bg-surface-muted text-muted">
        <Icon className="size-8" aria-hidden="true" />
      </div>
      <figcaption className="text-xs text-muted">{label}</figcaption>
    </figure>
  );
}

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { ImageIcon, Lock, Maximize2 } from "lucide-react";
import { Modal } from "../../../components/ui/Modal";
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

const ASPECTS = { card: "aspect-[1.586]", photo: "aspect-[3/2]", page: "aspect-[3/4]" };

// An image with its caption. Click to see it larger. Without `src` it shows an empty frame.
export function ImageTile({ label, icon: Icon = ImageIcon, src, aspect = "photo" }) {
  const [open, setOpen] = useState(false);
  if (!src) {
    return (
      <figure className="flex flex-col gap-2">
        <div
          className={cn(
            "grid place-items-center rounded-xl border border-line bg-surface-muted text-muted",
            ASPECTS[aspect],
          )}
        >
          <Icon className="size-8" aria-hidden="true" />
        </div>
        <figcaption className="text-xs text-muted">{label}</figcaption>
      </figure>
    );
  }
  return (
    <figure className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${label} larger`}
        className={cn(
          "group relative overflow-hidden rounded-xl border border-line bg-surface-muted transition-shadow hover:shadow-card",
          ASPECTS[aspect],
        )}
      >
        <img
          src={src}
          alt={label}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute right-2 bottom-2 grid size-7 place-items-center rounded-lg bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden="true" />
        </span>
      </button>
      <figcaption className="text-xs text-muted">{label}</figcaption>
      <AnimatePresence>
        {open && (
          <Modal title={label} size="lg" onClose={() => setOpen(false)}>
            <img src={src} alt={label} className="mx-auto max-h-[70vh] w-auto rounded-lg border border-line" />
          </Modal>
        )}
      </AnimatePresence>
    </figure>
  );
}

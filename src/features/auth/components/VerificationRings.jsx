import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "../../../lib/utils";

// Outer ring first. Text comes from the PRD verification features.
const CHECKS = [
  { label: "Document", title: "Identity document", text: "Live camera capture, OCR and authenticity checks." },
  { label: "Liveness", title: "Liveness", text: "Confirms a real person is in front of the camera." },
  { label: "Face match", title: "Face matching", text: "Compares the live face with the document photo." },
  { label: "Risk", title: "Risk decision", text: "Device, network and fraud signals with clear reasons." },
];

const RING_SIZES = ["100%", "78%", "56%", "36%"];
const STEP_MS = 3200;

function usePrefersReducedMotion() {
  const [reduced] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  return reduced;
}

// Decorative layered-checks illustration for the auth screens.

export function VerificationRings() {
  const [active, setActive] = useState(1);

  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = setInterval(() => setActive((index) => (index + 1) % CHECKS.length), STEP_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const current = CHECKS[active];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(340px,34vh)]" aria-hidden="true">
      <div className="absolute inset-[-6%] animate-spin-slow rounded-full border border-dashed border-line-strong" />
      {CHECKS.map((check, index) => (
        <div
          key={check.label}
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-700",
            index === active
              ? "border-accent bg-accent/10 shadow-[0_0_48px_-8px_var(--accent)]"
              : "border-line-strong bg-brand/[0.03]",
          )}
          style={{ width: RING_SIZES[index], height: RING_SIZES[index] }}
        >
          <span
            className={cn(
              "absolute top-[5%] left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase transition-colors",
              index === active ? "text-accent" : "text-muted",
            )}
          >
            {check.label}
          </span>
        </div>
      ))}
      <div className="absolute top-1/2 left-1/2 grid size-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-on-brand shadow-glow">
        <ShieldCheck className="size-1/2" strokeWidth={1.75} />
      </div>

      <div
        key={current.label}
        className="absolute -bottom-4 -left-16 w-60 animate-fade-up rounded-2xl border border-line border-t-2 border-t-accent bg-surface/90 p-4 shadow-card backdrop-blur"
      >
        <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
          Check {active + 1} of {CHECKS.length}
        </p>
        <p className="mt-1 text-base font-semibold text-ink">{current.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{current.text}</p>
        <div className="mt-3 flex gap-1.5">
          {CHECKS.map((check, index) => (
            <span
              key={check.label}
              className={cn(
                "h-1 rounded-full transition-all",
                index === active ? "w-6 bg-accent" : "w-3 bg-line-strong",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { Code2, Database, Globe } from "lucide-react";

const FACTS = [
  { icon: Globe, label: "14 markets" },
  { icon: Code2, label: "Web & mobile SDKs" },
  { icon: Database, label: "Bring your own storage" },
];

// Halftone ID card: dots are only drawn where the mask is white.
function HalftoneCard() {
  return (
    <svg viewBox="0 0 600 520" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id="auth-dots-lg" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="2.6" fill="var(--auth-panel-dot)" />
        </pattern>
        <pattern id="auth-dots-sm" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="1.4" fill="var(--auth-panel-dot)" />
        </pattern>
        <radialGradient id="auth-fade" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </radialGradient>
        <mask id="auth-card-mask">
          <g transform="rotate(-9 300 250)">
            <rect x="110" y="120" width="380" height="245" rx="22" fill="none" stroke="white" strokeWidth="16" />
            <circle cx="200" cy="220" r="38" fill="white" />
            <path d="M138 320c6-40 34-60 62-60s56 20 62 60z" fill="white" />
            <rect x="290" y="190" width="150" height="16" rx="8" fill="white" />
            <rect x="290" y="226" width="110" height="14" rx="7" fill="white" />
            <rect x="290" y="260" width="130" height="14" rx="7" fill="white" />
            <rect x="290" y="300" width="80" height="22" rx="4" fill="white" />
          </g>
          <g fill="none" stroke="white" strokeWidth="10" strokeLinecap="round">
            <path d="M60 70v-30h40M540 70v-30h-40M60 440v30h40M540 440v30h-40" />
          </g>
        </mask>
        <mask id="auth-fade-mask">
          <rect width="600" height="520" fill="url(#auth-fade)" />
        </mask>
      </defs>
      <rect width="600" height="520" fill="url(#auth-dots-sm)" mask="url(#auth-fade-mask)" opacity="0.6" />
      <rect width="600" height="520" fill="url(#auth-dots-lg)" mask="url(#auth-card-mask)" />
    </svg>
  );
}

// Product panel on large screens. Decorative and informational only.
export function AuthShowcase() {
  return (
    <aside className="relative hidden w-[49%] shrink-0 flex-col overflow-hidden rounded-[22px] bg-(--auth-panel) bg-[radial-gradient(85%_70%_at_62%_28%,var(--auth-panel-light),transparent_75%)] lg:flex">
      <div className="relative z-10 flex items-start justify-between gap-4 p-6">
        <p className="rounded-md bg-(--auth-tag) px-3 py-1.5 font-mono text-xs tracking-[0.14em] text-white uppercase">
          Documents · Liveness · Face match
        </p>
        <Link
          to="/register"
          className="rounded-md bg-(--auth-tag) px-3 py-1.5 font-mono text-xs tracking-[0.14em] whitespace-nowrap text-white uppercase hover:bg-black"
        >
          Sandbox is free
        </Link>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-16 bottom-[19rem] flex items-center justify-center px-10">
        <div className="aspect-[600/520] h-full max-h-[560px] max-w-full">
          <HalftoneCard />
        </div>
      </div>

      <div className="relative z-10 mt-auto p-6">
        <div className="flex h-[246px] w-[460px] max-w-full flex-col rounded-[20px] border border-line bg-surface p-6">
          <h2 className="text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.02em] text-ink">
            Check documents, faces and devices in one flow
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Live document capture, liveness, face matching and risk checks for banks, NBFCs, fintechs and insurers.
            Build your workflow in Sandbox for free.
          </p>
          <ul className="mt-auto flex gap-1.5">
            {FACTS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface-muted px-2 py-1 text-xs font-medium whitespace-nowrap text-ink"
              >
                <Icon className="size-3.5 text-muted" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

import { Fingerprint, Layers, ScanLine } from "lucide-react";
import { Logo } from "../../../components/ui/Logo";
import { VerificationRings } from "./VerificationRings";

const HIGHLIGHTS = [
  { icon: ScanLine, title: "Live document capture", text: "No gallery uploads" },
  { icon: Fingerprint, title: "Liveness and face match", text: "In one guided flow" },
  { icon: Layers, title: "No-code workflows", text: "Your rules, versioned" },
];

// Left brand panel on large screens. Decorative and informational only.
export function AuthShowcase() {
  return (
    <aside className="relative hidden overflow-hidden border-r border-line bg-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="bg-glow absolute inset-0" aria-hidden="true" />
      <div className="bg-grid absolute inset-0" aria-hidden="true" />

      <div className="relative flex min-h-0 flex-1 flex-col px-12 py-10 xl:px-16">
        <Logo />

        <div className="mt-10 max-w-xl 2xl:mt-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink shadow-card">
            <span className="size-2 rounded-full bg-success shadow-[0_0_0_3px_var(--success-soft)]" />
            Identity verification for regulated businesses
          </span>
          <h2 className="mt-6 text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-ink xl:text-5xl">
            Verify every customer,
            <span className="text-gradient block">at every layer.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft">
            Documents, liveness, face matching and risk checks in one workflow, built for banks, NBFCs, fintechs and
            insurers.
          </p>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center py-10">
          <VerificationRings />
        </div>

        <ul className="grid grid-cols-3 border-t border-line">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className={index > 0 ? "border-l border-line pt-6 pl-5" : "pt-6 pr-5"}>
              <Icon className="size-5 text-accent" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
              <p className="mt-0.5 text-xs text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

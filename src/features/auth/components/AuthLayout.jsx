import { Logo } from "../../../components/ui/Logo";
import { cn } from "../../../lib/utils";
import { AuthShowcase } from "./AuthShowcase";

const CURRENT_YEAR = new Date().getFullYear();

/*
  Layout for every screen before the portal (PRD section 2).
  Left: brand panel (large screens). Right: the form.
  icon: optional status icon shown above the title.
*/
export function AuthLayout({ eyebrow, icon, title, description, children, footer, wide = false }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <AuthShowcase />

      <div className="relative flex min-h-screen flex-col">
        <div className="bg-grid absolute inset-0 lg:hidden" aria-hidden="true" />
        <header className="relative flex h-16 items-center px-6 lg:hidden">
          <Logo />
        </header>

        <main id="main" className="relative flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className={cn("w-full animate-fade-up", wide ? "max-w-lg" : "max-w-[420px]")}>
            {icon}
            {eyebrow && (
              <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-brand-fg uppercase">{eyebrow}</p>
            )}
            <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-ink">{title}</h1>
            {description && <div className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{description}</div>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-ink-soft">{footer}</div>}
          </div>
        </main>

        <footer className="relative px-6 pb-6 text-center text-xs text-muted sm:px-10">
          © {CURRENT_YEAR} Octify. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

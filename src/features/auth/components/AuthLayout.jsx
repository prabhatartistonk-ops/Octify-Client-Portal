import { useState } from "react";
import { Globe, Lock } from "lucide-react";
import { Logo, LogoMark } from "../../../components/ui/Logo";
import { SelectBase } from "../../../components/ui/Select";
import { cn } from "../../../lib/utils";
import { AUTH_LANGUAGES } from "../data/authConfig";
import { AnimatedPage } from "../../../components/motion/Animated";
import { AuthShowcase } from "./AuthShowcase";

const CURRENT_YEAR = new Date().getFullYear();

function LanguageSelect() {
  const [language, setLanguage] = useState("en");
  return (
    <SelectBase
      aria-label="Language"
      size="ghost"
      startIcon={<Globe className="size-4" />}
      options={AUTH_LANGUAGES}
      value={language}
      onChange={setLanguage}
      className="w-auto"
      menuClassName="w-48"
      align="right"
    />
  );
}

/*
  Frame for every screen before the portal (PRD section 2).
  Large screens: form on the left, product panel on the right; short screens use tighter spacing so nothing scrolls.
  icon: optional status icon shown above the title instead of the logo mark.
*/
const WIDTHS = {
  narrow: "max-w-[400px]",
  default: "max-w-[460px]",
  wide: "max-w-[560px]",
};

// Narrow forms (sign in) use 44px fields and buttons.
const NARROW_SIZES = { "--field-h": "2.75rem", "--button-h-lg": "2.75rem" };

export function AuthLayout({ eyebrow, icon, title, description, children, footer, width = "default" }) {
  const wide = width === "wide";
  return (
    <div
      data-theme="dark"
      className="auth-theme min-h-screen bg-(--auth-page) text-ink sm:p-3 lg:h-screen lg:overflow-hidden lg:p-4 short:p-2.5"
    >
      <div className="flex min-h-screen bg-surface sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] sm:border sm:border-line lg:h-full lg:min-h-0 lg:gap-3 lg:p-3 short:p-2">
        <div className="relative flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8 lg:pl-5 short:h-12">
            <Logo />
            <LanguageSelect />
          </header>

          <main id="main" className="flex flex-1 justify-center px-5 py-8 sm:px-8 lg:items-center short:py-3">
            <AnimatedPage className={cn("w-full", WIDTHS[width])} style={width === "narrow" ? NARROW_SIZES : undefined}>
              <div className="flex flex-col items-center text-center">
                {icon ?? <LogoMark className="mb-5 size-11 short:hidden" />}
                {eyebrow && <p className="mb-2 text-sm font-medium text-brand-fg">{eyebrow}</p>}
                <h1 className="text-[1.875rem] leading-tight short:text-[1.625rem] font-semibold tracking-[-0.02em] text-ink">
                  {title}
                </h1>
                {description && (
                  <div
                    className={cn(
                      "mt-2 text-[0.9375rem] leading-relaxed text-ink-soft short:mt-1",
                      wide ? "max-w-lg" : "max-w-sm",
                    )}
                  >
                    {description}
                  </div>
                )}
              </div>
              <div className="mt-7 short:mt-5">{children}</div>
              {footer && <div className="mt-6 text-center text-[0.9375rem] text-ink-soft short:mt-4">{footer}</div>}
            </AnimatedPage>
          </main>

          <footer className="flex shrink-0 flex-col gap-2 px-5 pt-4 pb-5 text-sm text-muted short:pt-1 short:pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:pl-5">
            <span>© {CURRENT_YEAR} Octify</span>
            <span className="flex items-center gap-1.5">
              <Lock className="size-3.5" aria-hidden="true" />
              Encrypted in transit and at rest
            </span>
          </footer>
        </div>

        <AuthShowcase />
      </div>
    </div>
  );
}

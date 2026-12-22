import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m, useIsPresent } from "motion/react";
import { ArrowRight, BookOpenText, ChevronRight, LifeBuoy, X } from "lucide-react";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useT } from "../../../hooks/useT";
import { drawerRight, fade } from "../../../lib/motion";
import { NAV_ITEMS } from "../../../lib/navigation";
import { canAccess } from "../../../lib/permissions";
import { GUIDE_INTRO, GUIDE_KINDS, GUIDE_MODES, GUIDE_MODULES, GUIDE_STEPS } from "../data/guideContent";

const moduleOf = (path) => path.split("/")[1];

// Round guide button at the bottom right of every signed-in page. It opens the guide on the right.
export function GuideLauncher() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const t = useT();

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("Open guide")}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={t("Guide")}
        className="fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-brand text-on-brand shadow-[0_10px_30px_-10px_var(--brand-glow)] transition-[background-color,scale] duration-200 hover:bg-brand-hover active:scale-95 sm:right-6 sm:bottom-6 print:hidden"
      >
        <BookOpenText className="size-5" aria-hidden="true" />
      </button>
      <AnimatePresence>{open && <GuidePanel onClose={close} />}</AnimatePresence>
    </>
  );
}

function GuidePanel({ onClose }) {
  const present = useIsPresent();
  const titleId = useId();
  const closeRef = useRef(null);
  const role = useAuthStore((state) => state.user?.role);
  const t = useT();
  const modules = NAV_ITEMS.filter((item) => canAccess(role, item.key) && GUIDE_MODULES[item.key]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titleId} inert={!present}>
      <m.div
        {...fade}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-overlay backdrop-blur-[2px]"
      />
      <m.aside
        {...drawerRight}
        className="absolute inset-y-0 right-0 flex w-[440px] max-w-[92vw] flex-col border-l border-line bg-surface text-ink shadow-2xl sm:inset-y-2 sm:right-2 sm:rounded-2xl sm:border"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
              <BookOpenText className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-semibold">
                {t("Octify guide")}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{t("What this portal does and how it fits together")}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("Close guide")}
            className="rounded-lg p-1 text-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <GuideSection title={t("What Octify does")}>
            <p className="text-sm leading-relaxed text-ink-soft">{GUIDE_INTRO}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {GUIDE_KINDS.map((kind) => (
                <div key={kind.title} className="rounded-xl border border-line bg-surface-muted/50 p-3.5">
                  <p className="text-sm font-semibold">{kind.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{kind.text}</p>
                </div>
              ))}
            </div>
          </GuideSection>

          <GuideSection title={t("How a verification works")}>
            <ol className="relative flex flex-col gap-4">
              {GUIDE_STEPS.map((step, index) => {
                const reachable = canAccess(role, moduleOf(step.to));
                return (
                  <li key={step.title} className="relative flex gap-3">
                    {index < GUIDE_STEPS.length - 1 && (
                      <span aria-hidden="true" className="absolute top-8 bottom-[-12px] left-3.5 w-px bg-line" />
                    )}
                    <span className="relative grid size-7 shrink-0 place-items-center rounded-full border border-line bg-surface text-xs font-semibold tabular-nums">
                      {index + 1}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-sm font-semibold">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                      {reachable && (
                        <Link
                          to={step.to}
                          onClick={onClose}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-fg hover:underline"
                        >
                          {t("Open")}
                          <ArrowRight className="size-3" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </GuideSection>

          <GuideSection title={t("Sandbox and Production")}>
            <p className="text-sm leading-relaxed text-ink-soft">{GUIDE_MODES}</p>
          </GuideSection>

          <GuideSection title={t("Where things are")}>
            <ul className="-mx-2 flex flex-col">
              {modules.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <Link
                      to={item.to}
                      onClick={onClose}
                      className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-surface-muted"
                    >
                      <Icon className="size-4 shrink-0 text-muted group-hover:text-ink" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{t(item.label)}</span>
                        <span className="block text-xs text-muted">{GUIDE_MODULES[item.key]}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </GuideSection>
        </div>

        {canAccess(role, "support") && (
          <footer className="flex shrink-0 items-center gap-3 border-t border-line px-6 py-4 text-sm">
            <LifeBuoy className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="flex-1 truncate text-muted">{t("Need more help?")}</span>
            <Link to="/support/help" onClick={onClose} className="font-semibold text-brand-fg hover:underline">
              {t("Help articles")}
            </Link>
            <Link to="/support/tickets" onClick={onClose} className="font-semibold text-brand-fg hover:underline">
              {t("Contact support")}
            </Link>
          </footer>
        )}
      </m.aside>
    </div>
  );
}

function GuideSection({ title, children }) {
  return (
    <section className="border-b border-line py-5 first:pt-0 last:border-b-0 last:pb-0">
      <h3 className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      {children}
    </section>
  );
}

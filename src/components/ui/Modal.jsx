import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { m, useIsPresent } from "motion/react";
import { fade, modalPanel } from "../../lib/motion";
import { cn } from "../../lib/utils";

const SIZES = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };

/*
  Native <dialog>: the browser handles the focus trap, Esc and returning focus.
  The dialog itself is a clear full-screen layer; the dimmed backdrop and the panel inside it fade and scale.
  To animate closing, render the modal inside <AnimatePresence>: it stays on screen until the exit finishes,
  and is inert meanwhile so nothing in it can be clicked or focused.
*/
export function Modal({ title, description, children, footer, onClose, size = "md" }) {
  const ref = useRef(null);
  const titleId = useId();
  const present = useIsPresent();

  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      previousFocus?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      inert={!present}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center overflow-hidden bg-transparent p-4 text-ink backdrop:bg-transparent open:flex"
    >
      <m.div {...fade} aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-overlay backdrop-blur-sm" />
      <m.div
        {...modalPanel}
        className={cn(
          "relative flex max-h-full w-full flex-col rounded-2xl border border-line bg-surface shadow-card",
          SIZES[size],
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-start justify-between gap-4 px-6 py-5",
            children && "border-b border-line",
          )}
        >
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-base font-semibold">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-muted">{description}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>
        {children && <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>}
        {footer && <div className="flex shrink-0 justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </m.div>
    </dialog>
  );
}

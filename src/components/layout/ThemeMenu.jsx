import { useEffect, useId, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ACCENTS, accentHex, accentTokens, contrast, DEFAULT_ACCENT, normaliseHex } from "../../lib/accent";
import { dropdown } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { useThemeStore } from "../../stores/useThemeStore";
import { AnimatedPopover } from "../motion/Animated";

const MODES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

// Light or dark mode and the accent colour (10 presets or any custom colour), from the top bar.
export function ThemeMenu({ buttonClassName }) {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const accent = useThemeStore((state) => state.accent);
  const customColor = useThemeStore((state) => state.customColor);
  const setAccent = useThemeStore((state) => state.setAccent);
  const setCustomColor = useThemeStore((state) => state.setCustomColor);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(customColor);
  const ref = useRef(null);
  const hexId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = accentHex(accent, customColor);
  const tokens = accentTokens(current);
  const darkText = tokens[theme]["--on-brand"] !== "#ffffff";
  const lowContrast = contrast(current, theme === "dark" ? "#161618" : "#ffffff") < 3;
  const draftValid = Boolean(normaliseHex(draft));

  function pickCustom(value) {
    setDraft(value);
    const hex = normaliseHex(value);
    if (hex) setCustomColor(hex);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setDraft(customColor);
          setOpen((value) => !value);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Theme and colour"
        className={buttonClassName}
      >
        <Palette className="size-[18px]" />
        <span
          className="absolute right-1.5 bottom-1.5 size-2 rounded-full bg-brand ring-2 ring-background"
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedPopover
            variants={dropdown()}
            role="dialog"
            aria-label="Theme and colour"
            className="absolute right-0 z-30 mt-2 flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-4 rounded-xl border border-line bg-surface p-4 shadow-card max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:w-auto max-sm:max-w-none"
          >
            <div>
              <p className="text-xs font-semibold text-muted">Mode</p>
              <div
                role="radiogroup"
                aria-label="Mode"
                className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1"
              >
                {MODES.map((mode) => (
                  <button
                    key={mode.value}
                    type="button"
                    role="radio"
                    aria-checked={theme === mode.value}
                    onClick={() => setTheme(mode.value)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition-colors",
                      theme === mode.value ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink",
                    )}
                  >
                    <mode.icon className="size-4" aria-hidden="true" />
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted">Colour</p>
              <div role="radiogroup" aria-label="Colour" className="mt-2 grid grid-cols-5 gap-2">
                {ACCENTS.map((item) => {
                  const selected = accent === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={item.label}
                      title={item.label}
                      onClick={() => setAccent(item.id)}
                      style={{ backgroundColor: item.hex }}
                      className={cn(
                        "grid aspect-square place-items-center rounded-full transition-transform hover:scale-105",
                        selected && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                      )}
                    >
                      {selected && <Check className="size-4 text-white" strokeWidth={3} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor={hexId} className="text-xs font-semibold text-muted">
                Custom colour
              </label>
              <div className="mt-2 flex items-center gap-2">
                <label
                  className={cn(
                    "relative grid size-10 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-line-strong",
                    accent === "custom" && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                  )}
                  style={{ backgroundColor: normaliseHex(draft) ?? customColor }}
                >
                  <span className="sr-only">Pick a custom colour</span>
                  <input
                    type="color"
                    value={normaliseHex(draft) ?? customColor}
                    onChange={(event) => pickCustom(event.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
                <input
                  id={hexId}
                  value={draft}
                  onChange={(event) => pickCustom(event.target.value)}
                  maxLength={7}
                  spellCheck={false}
                  autoComplete="off"
                  aria-invalid={!draftValid || undefined}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 font-mono text-sm uppercase focus:border-brand focus:outline-none aria-invalid:border-danger"
                  placeholder="#3B6FD8"
                />
              </div>
              {!draftValid && <p className="mt-1 text-xs text-danger">Enter a colour like #3B6FD8.</p>}
            </div>

            <div className="flex flex-col gap-2 rounded-lg border border-line bg-background p-3">
              <p className="text-xs font-semibold text-muted">Preview</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-on-brand">Button</span>
                <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-fg">Badge</span>
                <span className="text-xs font-semibold text-brand-fg underline underline-offset-2">Link</span>
              </div>
              {(darkText || lowContrast) && (
                <p className="text-xs text-muted">
                  {darkText ? "Buttons use dark text on this colour so they stay readable. " : ""}
                  Text and icons use a {theme === "dark" ? "lighter" : "darker"} shade of it for the same reason.
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={accent === DEFAULT_ACCENT}
              onClick={() => setAccent(DEFAULT_ACCENT)}
              className="self-start text-xs font-semibold text-brand-fg hover:underline disabled:pointer-events-none disabled:text-muted"
            >
              Reset to Octify blue
            </button>
          </AnimatedPopover>
        )}
      </AnimatePresence>
    </div>
  );
}

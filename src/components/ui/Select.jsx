import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { dropdown } from "../../lib/motion";
import { AnimatedPopover } from "../motion/Animated";
import { cn } from "../../lib/utils";
import { describedBy, fieldClass } from "./fieldStyles";
import { Field } from "./Input";

const TRIGGER_SIZES = {
  md: "h-(--field-h) rounded-(--field-radius) px-3.5",
  ghost:
    "h-9 rounded-lg border-transparent bg-transparent px-2.5 font-medium hover:border-transparent hover:bg-surface-muted",
  sm: "h-9 rounded-full px-3.5 font-medium",
};

// Keep in step with the menu's max-h-72 (18rem).
const MENU_MAX_HEIGHT_PX = 288;
const VIEWPORT_GAP_PX = 16;
const TYPEAHEAD_RESET_MS = 600;

const normalise = (text) => String(text).toLowerCase();

// Next enabled option from `start` in direction `step` (1 or -1). Returns -1 if none.
function findEnabled(options, start, step) {
  for (let index = start; index >= 0 && index < options.length; index += step) {
    if (!options[index].disabled) return index;
  }
  return -1;
}

/*
  Custom select used everywhere instead of the native <select>.
  Follows the WAI-ARIA "select-only combobox" pattern: keyboard (arrows, Home/End,
  Enter/Space, Esc, Tab, type-ahead), screen reader roles, and click outside to close.

  options: [{ value, label, triggerLabel?, description?, disabled? }]
  onChange(value): called with the chosen option's value (not an event).
  searchable: adds a search box, for long lists such as countries or time zones.
  name: set on the trigger button, so forms can focus it with [name="..."].
*/
export function SelectBase({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select…",
  disabled = false,
  invalid = false,
  required = false,
  size = "md",
  searchable = false,
  searchPlaceholder = "Search…",
  startIcon,
  prefix,
  className,
  menuClassName,
  align = "left",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
}) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const listId = `${triggerId}-listbox`;
  const optionId = (index) => `${triggerId}-option-${index}`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dropUp, setDropUp] = useState(false);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const typeahead = useRef({ text: "", timer: null });

  const selected = options.find((option) => option.value === value);
  const visibleOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const term = normalise(query.trim());
    return options.filter((option) => normalise(option.label).includes(term));
  }, [options, query, searchable]);

  const closeMenu = useCallback((returnFocus = true) => {
    setOpen(false);
    setQuery("");
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  function openMenu() {
    if (disabled) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < MENU_MAX_HEIGHT_PX + VIEWPORT_GAP_PX && rect.top > spaceBelow);
    }
    const selectedIndex = options.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : findEnabled(options, 0, 1));
    setQuery("");
    setOpen(true);
  }

  function choose(index) {
    const option = visibleOptions[index];
    if (!option || option.disabled) return;
    if (option.value !== value) onChange?.(option.value);
    closeMenu();
  }

  function move(step) {
    const start = activeIndex + step;
    const next = findEnabled(visibleOptions, start, step);
    if (next !== -1) setActiveIndex(next);
  }

  // Type a few letters to jump to a matching option, like the native select.
  function handleTypeahead(character) {
    const state = typeahead.current;
    clearTimeout(state.timer);
    state.text += normalise(character);
    state.timer = setTimeout(() => {
      state.text = "";
    }, TYPEAHEAD_RESET_MS);

    const current = open ? activeIndex : options.findIndex((option) => option.value === value);
    const ordered = [...options.slice(current + 1), ...options.slice(0, current + 1)];
    const match = ordered.find((option) => !option.disabled && normalise(option.label).startsWith(state.text));
    if (!match) return;
    const matchIndex = options.indexOf(match);
    if (open) setActiveIndex(matchIndex);
    else if (match.value !== value) onChange?.(match.value);
  }

  function handleKeyDown(event) {
    const fromSearch = event.target === searchRef.current;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (open) move(1);
        else openMenu();
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) move(-1);
        else openMenu();
        break;
      case "Home":
        if (!open) break;
        event.preventDefault();
        setActiveIndex(findEnabled(visibleOptions, 0, 1));
        break;
      case "End":
        if (!open) break;
        event.preventDefault();
        setActiveIndex(findEnabled(visibleOptions, visibleOptions.length - 1, -1));
        break;
      case "Enter":
        event.preventDefault();
        if (open) choose(activeIndex);
        else openMenu();
        break;
      case " ":
        if (fromSearch) break;
        event.preventDefault();
        if (open) choose(activeIndex);
        else openMenu();
        break;
      case "Escape":
        if (!open) break;
        // Stop here so a surrounding modal or menu doesn't close too.
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
        break;
      case "Tab":
        if (open) closeMenu(false);
        break;
      default:
        if (!fromSearch && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          handleTypeahead(event.key);
        }
    }
  }

  // Close on a click outside.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) closeMenu(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [closeMenu, open]);

  // Move focus into the search box when it opens.
  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current?.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  // Clear the type-ahead timer on unmount.
  useEffect(() => {
    const state = typeahead.current;
    return () => clearTimeout(state.timer);
  }, []);

  const activeDescendant = open && activeIndex >= 0 && visibleOptions[activeIndex] ? optionId(activeIndex) : undefined;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        name={name}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={searchable ? undefined : activeDescendant}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(fieldClass, TRIGGER_SIZES[size], "flex items-center gap-2 text-left focus:border-line-strong")}
      >
        {startIcon && (
          <span className="shrink-0 text-muted" aria-hidden="true">
            {startIcon}
          </span>
        )}
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-muted")}>
          {prefix && <span className="mr-1.5 font-normal text-muted">{prefix}</span>}
          {selected ? (selected.triggerLabel ?? selected.label) : placeholder}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedPopover
            variants={dropdown(dropUp)}
            className={cn(
              "absolute z-50 min-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-card",
              dropUp ? "bottom-full mb-2" : "top-full mt-2",
              align === "right" ? "right-0" : "left-0",
              menuClassName,
            )}
          >
            {searchable && (
              <div className="border-b border-line p-2">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    role="combobox"
                    aria-label={searchPlaceholder}
                    aria-autocomplete="list"
                    aria-expanded="true"
                    aria-controls={listId}
                    aria-activedescendant={activeDescendant}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={searchPlaceholder}
                    className="h-9 w-full rounded-lg bg-surface-muted pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:outline-none"
                  />
                </div>
              </div>
            )}

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={ariaLabelledBy}
              aria-label={ariaLabelledBy ? undefined : ariaLabel}
              tabIndex={-1}
              className="max-h-72 scrollbar-none overflow-y-auto overscroll-contain p-1"
            >
              {visibleOptions.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No matches</li>}
              {visibleOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === activeIndex;
                return (
                  <li
                    key={option.value}
                    id={optionId(index)}
                    data-index={index}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseMove={() => !option.disabled && setActiveIndex(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(index)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink",
                      isActive && "bg-surface-muted",
                      option.disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.description && (
                        <span className="block truncate text-xs font-normal text-muted">{option.description}</span>
                      )}
                    </span>
                    <Check
                      className={cn("size-4 shrink-0 text-brand-fg", !isSelected && "invisible")}
                      aria-hidden="true"
                    />
                  </li>
                );
              })}
            </ul>
          </AnimatedPopover>
        )}
      </AnimatePresence>
    </div>
  );
}

// Form version with label, hint and error. Same props as SelectBase plus label/hint/error.
export function Select({ label, hint, error, required, id, ...props }) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <Field label={label} hint={hint} error={error} required={required} id={selectId}>
      <SelectBase
        id={selectId}
        required={required}
        invalid={Boolean(error)}
        aria-describedby={describedBy(selectId, { error, hint })}
        {...props}
      />
    </Field>
  );
}

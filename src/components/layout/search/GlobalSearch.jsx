import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { CornerDownLeft, Search, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { cn } from "../../../lib/utils";
import { GROUPS, searchEntries, useSearchIndex } from "./useSearchIndex";

const QUICK = [
  "/dashboard",
  "/verifications/users",
  "/review",
  "/workflows",
  "/developers/keys",
  "/billing",
  "/support",
];
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

function Highlight({ text, query }) {
  const word = query.trim().split(/\s+/)[0]?.toLowerCase();
  const at = word ? text.toLowerCase().indexOf(word) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-brand-soft text-inherit">{text.slice(at, at + word.length)}</mark>
      {text.slice(at + word.length)}
    </>
  );
}

// Searches pages, sessions, KYB cases, workflows, team, keys, webhooks, tickets and help (Ctrl/Cmd + K).
export function GlobalSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
        className="relative grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-muted hover:text-ink xl:flex xl:h-9 xl:w-64 xl:items-center xl:gap-2 xl:rounded-full xl:border xl:border-line xl:bg-surface xl:px-3 xl:text-muted xl:hover:border-line-strong xl:hover:bg-surface"
      >
        <Search className="size-[18px] xl:size-4" aria-hidden="true" />
        <span className="hidden flex-1 text-left text-sm xl:block">Search…</span>
        <kbd className="hidden rounded border border-line bg-surface-muted px-1.5 font-sans text-[11px] font-medium xl:block">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      {createPortal(
        <AnimatePresence>{open && <SearchDialog onClose={() => setOpen(false)} />}</AnimatePresence>,
        document.body,
      )}
    </>
  );
}

function SearchDialog({ onClose }) {
  const navigate = useNavigate();
  const index = useSearchIndex();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const results = useMemo(() => {
    if (query.trim()) return searchEntries(index, query);
    return QUICK.map((to) => index.find((entry) => entry.group === "pages" && entry.to === to)).filter(Boolean);
  }, [index, query]);

  const sections = useMemo(() => {
    let start = 0;
    return GROUPS.map((group) => ({ ...group, items: results.filter((entry) => entry.group === group.key) }))
      .filter((group) => group.items.length)
      .map((group) => {
        const section = { ...group, start };
        start += group.items.length;
        return section;
      });
  }, [results]);
  const flat = sections.flatMap((section) => section.items);

  useEffect(() => {
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(entry) {
    if (!entry) return;
    onClose();
    navigate(entry.to);
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (flat.length ? (value + 1) % flat.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (flat.length ? (value - 1 + flat.length) % flat.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(flat[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-[10vh] sm:p-6 sm:pt-[12vh]">
      <m.div
        className="absolute inset-0 bg-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="relative flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={flat[active] ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search sessions, customers, workflows, people, tickets…"
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
          <kbd className="hidden rounded border border-line bg-surface-muted px-1.5 text-[11px] font-medium text-muted sm:block">
            Esc
          </kbd>
        </div>

        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="scrollbar-none overflow-y-auto py-2"
        >
          {sections.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-semibold">No results for “{query.trim()}”</p>
              <p className="mt-1 text-sm text-muted">
                Try a session ID, customer reference, name, workflow or ticket number.
              </p>
            </div>
          ) : (
            sections.map((section) => (
              <div key={section.key} role="group" aria-label={section.label} className="px-2 pb-1">
                <p className="px-3 pt-2 pb-1 text-xs font-semibold text-muted">
                  {query.trim() ? section.label : "Go to"}
                </p>
                {section.items.map((entry, offset) => {
                  const index = section.start + offset;
                  const Icon = entry.icon ?? section.icon;
                  return (
                    <div
                      key={`${entry.group}-${entry.id}`}
                      id={`${listId}-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={index === active}
                      onMouseMove={() => setActive(index)}
                      onClick={() => go(entry)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2",
                        index === active ? "bg-surface-muted" : "",
                      )}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-fg">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          <Highlight text={entry.title} query={query} />
                        </span>
                        {entry.subtitle && <span className="block truncate text-xs text-muted">{entry.subtitle}</span>}
                      </span>
                      {index === active && <CornerDownLeft className="size-4 shrink-0 text-muted" aria-hidden="true" />}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="hidden items-center gap-4 border-t border-line px-4 py-2 text-xs text-muted sm:flex">
          <span>↑ ↓ to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">Only what your role can see is shown</span>
        </div>
      </m.div>
    </div>
  );
}

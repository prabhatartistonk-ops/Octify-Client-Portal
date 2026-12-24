import { Children, Fragment, createContext, isValidElement, useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { useLayoutStore } from "../../stores/useLayoutStore";
import { Modal } from "./Modal";

const PREVIEW_FIELDS = 2;
const CardsContext = createContext(null);

const TEXT_CLASS = /^(font-|tabular-nums$|uppercase$|text-(?!left$|right$|center$|start$|end$))/;
const textClasses = (className = "") =>
  className
    .split(/\s+/)
    .filter((token) => token && !token.includes(":") && TEXT_CLASS.test(token))
    .join(" ");

function flatten(children) {
  return Children.toArray(children).flatMap((child) =>
    isValidElement(child) && child.type === Fragment ? flatten(child.props.children) : [child],
  );
}

function textOf(node, visibleOnly = false) {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map((child) => textOf(child, visibleOnly)).join(" ");
  if (!isValidElement(node)) return "";
  if (node.props.cardLabel) return node.props.cardLabel;
  if (visibleOnly && /(^|\s)sr-only(\s|$)/.test(node.props.className ?? "")) return "";
  return textOf(node.props.children, visibleOnly);
}

const clean = (text) => text.replace(/\s+/g, " ").trim();

// The first piece of text in a cell, such as a name without the badge and description beside it.
function firstText(node) {
  if (typeof node === "string" || typeof node === "number") return clean(String(node));
  const list = Array.isArray(node) ? node : isValidElement(node) ? [node.props.children] : [];
  for (const child of list.flat()) {
    const text = firstText(child);
    if (text) return text;
  }
  return "";
}

// A column's name: its visible text, or the screen-reader text when nothing is visible (an "Actions" column).
const labelOf = (cell) => clean(textOf(cell, true)) || clean(textOf(cell));

// Column names from the last header row, in column order.
function headerLabels(children) {
  const head = flatten(children).find((child) => isValidElement(child) && child.type === THead);
  const rows = head ? flatten(head.props.children).filter((child) => isValidElement(child)) : [];
  const last = rows[rows.length - 1];
  if (!last) return [];
  return flatten(last.props.children).filter(isValidElement).map(labelOf);
}

export function Table({ children, className, cards = true, ...props }) {
  const listView = useLayoutStore((state) => state.listView);
  if (!cards || listView !== "cards") {
    return (
      <table className={className} {...props}>
        {children}
      </table>
    );
  }
  const { "aria-label": label, "aria-labelledby": labelledBy } = props;
  return (
    <CardsContext.Provider value={headerLabels(children)}>
      <div
        role="list"
        aria-label={label}
        aria-labelledby={labelledBy}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3 p-4 text-left text-sm sm:p-5"
      >
        {children}
      </div>
    </CardsContext.Provider>
  );
}

export function Caption({ children, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return null;
  return <caption {...props}>{children}</caption>;
}

export function THead({ children, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return null;
  return <thead {...props}>{children}</thead>;
}

export function TBody({ children, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return children;
  return <tbody {...props}>{children}</tbody>;
}

export function Tr({ children, className, cardHref, ...props }) {
  const labels = useContext(CardsContext);
  if (!labels) {
    return (
      <tr className={className} {...props}>
        {children}
      </tr>
    );
  }
  return (
    <CardRow labels={labels} className={className} cardHref={cardHref} {...props}>
      {children}
    </CardRow>
  );
}

// A cell outside a card row's layout (card view) keeps its handlers and text style only.
function CardCell({ cell, className }) {
  const { children, className: cellClass, colSpan: _span, scope: _scope, cardLabel: _label, ...rest } = cell.props;
  return (
    <div className={cn("min-w-0 break-words", textClasses(cellClass), className)} {...rest}>
      {children}
    </div>
  );
}

function CardRow({ labels, children, className, cardHref, ...props }) {
  const [details, setDetails] = useState(false);
  const cells = flatten(children).filter(isValidElement);

  // A single wide cell is a message or a detail block, not a record.
  if (cells.length === 1 && Number(cells[0].props.colSpan) > 1) {
    return (
      <div role="listitem" className="col-span-full">
        <CardCell cell={cells[0]} />
      </div>
    );
  }

  const named = cells.map((cell, index) => ({ cell, label: labels[index] ?? "" }));
  const firstNamed = named.findIndex((item) => item.label);
  const lead = firstNamed > 0 ? named.slice(0, firstNamed) : [];
  const title = named[firstNamed] ?? named[0];
  const rest = named.slice(Math.max(firstNamed, 0) + 1);
  const lastLabel = rest[rest.length - 1]?.label.toLowerCase();
  const actions = rest.length && (!lastLabel || lastLabel === "actions" || lastLabel === "action") ? rest.pop() : null;
  const preview = rest.slice(0, PREVIEW_FIELDS);
  const hasMore = rest.length > PREVIEW_FIELDS;
  const stop = (event) => event.stopPropagation();

  const field = ({ cell, label }, index) => (
    <div key={index} className="min-w-0">
      {label && <dt className="truncate text-xs text-muted">{label}</dt>}
      <dd className="mt-0.5 min-w-0 truncate text-ink" title={clean(textOf(cell.props.children)) || undefined}>
        <CardCell cell={cell} className="truncate [&_*]:max-w-full" />
      </dd>
    </div>
  );

  return (
    <div
      role="listitem"
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 shadow-card transition-colors",
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        {lead.map((item, index) => (
          <CardCell key={index} cell={item.cell} className="shrink-0" />
        ))}
        {title && (
          <div className="min-w-0 flex-1">
            {title.label && <p className="text-xs text-muted">{title.label}</p>}
            <CardCell cell={title.cell} className="font-medium text-ink" />
          </div>
        )}
        {actions && <CardCell cell={actions.cell} className="-mt-1 -mr-1 shrink-0" />}
      </div>

      {preview.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3">{preview.map(field)}</dl>
      )}

      {cardHref ? (
        <Link to={cardHref} onClick={stop} className={readMoreClass}>
          Read more
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      ) : (
        hasMore && (
          <button
            type="button"
            onClick={(event) => {
              stop(event);
              setDetails(true);
            }}
            onKeyDown={stop}
            className={readMoreClass}
          >
            Read more
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        )
      )}

      {/* Clicks inside the dialog must not reach the card's own click handler. */}
      <div onClick={stop} onKeyDown={stop} className="contents">
        <AnimatePresence>
          {details && (
            <Modal title={firstText(title?.cell.props.children) || "Details"} onClose={() => setDetails(false)}>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {rest.map(({ cell, label }, index) => (
                  <div key={index} className="min-w-0">
                    {label && <dt className="text-xs text-muted">{label}</dt>}
                    <dd className="mt-0.5 text-sm break-words text-ink">
                      <CardCell cell={cell} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Modal>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const readMoreClass =
  "mt-3 inline-flex items-center gap-1 self-start rounded-md text-xs font-semibold text-brand-fg hover:underline";

export function Th({ children, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return <CardCell cell={{ props: { children, ...props } }} />;
  return <th {...props}>{children}</th>;
}

export function Td({ children, cardLabel: _label, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return <CardCell cell={{ props: { children, ...props } }} />;
  return <td {...props}>{children}</td>;
}

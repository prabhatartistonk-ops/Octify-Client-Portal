import { Children, Fragment, createContext, isValidElement, useContext, useId, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { useLayoutStore } from "../../stores/useLayoutStore";
import { AnimatedCollapse } from "../motion/Animated";

/*
  Table parts for every list in the portal. In table view they render the plain <Table> elements with the
  same props. In card view (the switch in the top bar) each row becomes a card: the main field as its title,
  the first few fields underneath, and "Read more" for the rest. Column names come from the header row.
  Pass cards={false} to <Table> for a grid that only makes sense as a table.
*/

const PREVIEW_FIELDS = 4;
const LONG_VALUE = 18;
const CardsContext = createContext(null);
const SectionContext = createContext("body");

// Classes that style text, kept on a cell's content in card view. Layout classes (padding, widths,
// "hidden md:table-cell") belong to the table and are dropped.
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

function Section({ tag: Tag, name, children, ...props }) {
  const labels = useContext(CardsContext);
  if (labels) return <SectionContext.Provider value={name}>{children}</SectionContext.Provider>;
  return <Tag {...props}>{children}</Tag>;
}

export const TBody = (props) => <Section tag="tbody" name="body" {...props} />;
export const TFoot = (props) => <Section tag="tfoot" name="foot" {...props} />;

export function Tr({ children, className, ...props }) {
  const labels = useContext(CardsContext);
  if (!labels) {
    return (
      <tr className={className} {...props}>
        {children}
      </tr>
    );
  }
  return (
    <CardRow labels={labels} className={className} {...props}>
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

function CardRow({ labels, children, className, ...props }) {
  const section = useContext(SectionContext);
  const [open, setOpen] = useState(false);
  const moreId = useId();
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
  let rest = named.slice(Math.max(firstNamed, 0) + 1);
  // A last column with no name, or named "Actions", holds row controls: they go in the card's corner.
  const lastLabel = rest[rest.length - 1]?.label.toLowerCase();
  const actions = rest.length && (!lastLabel || lastLabel === "actions" || lastLabel === "action") ? rest.pop() : null;
  const preview = rest.slice(0, PREVIEW_FIELDS);
  const more = rest.slice(PREVIEW_FIELDS);

  // Name above value, both from the left edge, so long values wrap neatly under their name.
  // Short values sit two to a row. A long text, or a badge too wide for half the card, takes the whole row.
  const field = ({ cell, label }, index) => (
    <div
      key={index}
      className={cn(
        "max-w-full grow basis-[calc(50%-0.5rem)]",
        clean(textOf(cell.props.children)).length > LONG_VALUE && "basis-full",
      )}
    >
      {label && <dt className="text-xs text-muted">{label}</dt>}
      <dd className="mt-0.5 text-ink">
        <CardCell cell={cell} />
      </dd>
    </div>
  );

  return (
    <div
      role="listitem"
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 shadow-card transition-colors",
        section === "foot" && "bg-surface-muted/60",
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
        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-3 border-t border-line pt-3">{preview.map(field)}</dl>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <AnimatedCollapse id={moreId}>
            <dl className="flex flex-wrap gap-x-4 gap-y-3 pt-3">{more.map(field)}</dl>
          </AnimatedCollapse>
        )}
      </AnimatePresence>

      {more.length > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={moreId}
          onClick={(event) => {
            event.stopPropagation();
            setOpen((value) => !value);
          }}
          onKeyDown={(event) => event.stopPropagation()}
          className="mt-auto inline-flex items-center gap-1 self-start rounded-md pt-3 text-xs font-semibold text-brand-fg hover:underline"
        >
          {open ? "Show less" : `Read more (${more.length})`}
          <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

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

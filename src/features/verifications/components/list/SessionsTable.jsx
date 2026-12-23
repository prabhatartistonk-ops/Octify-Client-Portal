import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";
import { TBody, THead, Table, Td, Th, Tr } from "../../../../components/ui/DataTable";
import { memberName } from "../../../../lib/demoData";
import { cn } from "../../../../lib/utils";
import { workflowName } from "../../../workflows/stores/useWorkflowsStore";
import { DOCUMENT_TYPES } from "../../data/verificationsConfig";
import { Avatar } from "../Avatar";
import { RiskBadge, SessionStatusBadge } from "../StatusBadges";
import { useLayoutStore } from "../../../../stores/useLayoutStore";
import { SessionCards } from "./SessionCards";

const shortDate = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

function Assignee({ id }) {
  const name = memberName(id);
  return (
    <span className="flex max-w-36 items-center gap-2 text-ink-soft">
      <span
        className={cn(
          "grid size-6 place-items-center rounded-full text-[10px] font-semibold",
          name ? "bg-brand-soft text-brand-fg" : "border border-dashed border-line-strong",
        )}
        aria-hidden="true"
      >
        {name
          ? name
              .split(" ")
              .map((part) => part[0])
              .join("")
          : ""}
      </span>
      <span className="truncate">{name ?? "Unassigned"}</span>
    </span>
  );
}

/*
  The sessions on this page. With the quick view open (`compact`) only the person and status columns remain.
*/
export function SessionsTable({
  rows,
  compact,
  activeId,
  onOpen,
  selected,
  onSelect,
  allOnPage,
  onToggleAll,
  newestFirst,
  onToggleSort,
  access,
}) {
  const cards = useLayoutStore((state) => state.listView === "cards");
  if (cards) {
    return (
      <SessionCards
        rows={rows}
        activeId={activeId}
        onOpen={onOpen}
        selected={selected}
        onSelect={onSelect}
        access={access}
      />
    );
  }
  return (
    <div className="overflow-x-auto">
      <Table className={cn("w-full text-left text-sm", !compact && "md:min-w-[960px]")}>
        <THead className="text-xs whitespace-nowrap text-muted">
          <Tr className="border-b border-line">
            <Th scope="col" className="w-12 py-3 pr-2 pl-4">
              <input
                type="checkbox"
                aria-label="Select all on this page"
                checked={allOnPage}
                onChange={onToggleAll}
                className="size-4 accent-brand"
              />
            </Th>
            <Th scope="col" className="py-3 pr-3 font-medium">
              Person
            </Th>
            {compact ? (
              <Th scope="col" className="py-3 pr-4 font-medium">
                Status
              </Th>
            ) : (
              <>
                <Th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                  Status
                </Th>
                <Th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                  Risk
                </Th>
                <Th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                  Workflow
                </Th>
                <Th scope="col" className="hidden md:table-cell px-3 py-3 text-right font-medium">
                  <button
                    type="button"
                    onClick={onToggleSort}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Created
                    {newestFirst ? (
                      <ArrowDown className="size-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowUp className="size-3.5" aria-hidden="true" />
                    )}
                    <span className="sr-only">{newestFirst ? "newest first" : "oldest first"}</span>
                  </button>
                </Th>
                <Th scope="col" className="hidden md:table-cell px-3 py-3 text-right font-medium">
                  Completed
                </Th>
                <Th scope="col" className="hidden py-3 pr-5 pl-3 font-medium md:table-cell">
                  Assigned reviewer
                </Th>
              </>
            )}
          </Tr>
        </THead>
        <TBody className="divide-y divide-line">
          {rows.map((record) => {
            const isActive = record.id === activeId;
            return (
              <Tr
                key={record.id}
                onClick={() => onOpen(record.id)}
                aria-selected={isActive}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-surface-muted/50",
                  isActive && "bg-surface-muted/70",
                )}
              >
                <Td className="py-3 pr-2 pl-4" onClick={(event) => event.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${record.id}`}
                    checked={selected.includes(record.id)}
                    onChange={(event) => onSelect(record.id, event.target.checked)}
                    className="size-4 accent-brand"
                  />
                </Td>
                <Td className="py-3 pr-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={access.canSeeCustomer ? record.customerName : null} country={record.country} />
                    <div className="min-w-0 leading-tight">
                      <p className="flex max-w-52 items-center gap-2">
                        <Link
                          to={`/verifications/users/${record.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="truncate font-semibold text-ink hover:underline"
                        >
                          {!access.canSeeCustomer
                            ? "Name hidden"
                            : record.customerName !== "—"
                              ? record.customerName
                              : "No name yet"}
                        </Link>
                        {record.environment === "sandbox" && (
                          <span className="shrink-0 rounded-md bg-sandbox-soft px-1.5 py-0.5 text-[11px] font-medium text-sandbox">
                            Sandbox
                          </span>
                        )}
                      </p>
                      <p className="mt-1 max-w-52 truncate text-xs text-muted">
                        <span className="font-mono">{record.id}</span>
                        {record.ref && <span className="font-mono"> · {record.ref}</span>} ·{" "}
                        {DOCUMENT_TYPES[record.documentType]?.label}
                      </p>
                      {!compact && (
                        <p className="mt-1.5 md:hidden">
                          <SessionStatusBadge status={record.status} />
                        </p>
                      )}
                    </div>
                  </div>
                </Td>
                {compact ? (
                  <Td className="py-3 pr-4 whitespace-nowrap">
                    <SessionStatusBadge status={record.status} />
                  </Td>
                ) : (
                  <>
                    <Td className="hidden md:table-cell px-3 py-3 whitespace-nowrap">
                      <SessionStatusBadge status={record.status} />
                    </Td>
                    <Td className="hidden md:table-cell px-3 py-3 whitespace-nowrap">
                      <RiskBadge level={record.risk} />
                    </Td>
                    <Td className="hidden min-w-32 px-3 py-3 text-ink-soft md:table-cell">
                      {workflowName(record.workflow)}
                    </Td>
                    <Td className="hidden md:table-cell px-3 py-3 text-right whitespace-nowrap text-ink-soft">
                      {shortDate(record.createdAt)}
                    </Td>
                    <Td className="hidden md:table-cell px-3 py-3 text-right whitespace-nowrap text-ink-soft">
                      {record.completedAt ? shortDate(record.completedAt) : <span className="text-muted">—</span>}
                    </Td>
                    <Td className="hidden py-3 pr-5 pl-3 whitespace-nowrap md:table-cell">
                      <Assignee id={record.reviewer} />
                    </Td>
                  </>
                )}
              </Tr>
            );
          })}
        </TBody>
      </Table>
    </div>
  );
}

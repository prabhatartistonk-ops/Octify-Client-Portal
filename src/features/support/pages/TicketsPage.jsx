import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LifeBuoy, Plus, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { timeAgo } from "../../team/utils/team";
import { Segmented } from "../../workflows/components/builder/parts";
import { NewTicketModal } from "../components/NewTicketModal";
import { TicketStatus } from "../components/SupportParts";
import { TICKET_CATEGORIES } from "../data/supportConfig";
import { useSupportStore } from "../stores/useSupportStore";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";

const ALL = "all";
const OPEN = ["Open", "Assigned", "In Progress", "Waiting for Customer", "Reopened"];

// 14.5 Support tickets (PR-337 to PR-343).
export default function TicketsPage() {
  const { loading, failed, retry } = useListState();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const tickets = useSupportStore((state) => state.tickets);
  const create = useSupportStore((state) => state.create);
  const members = useTeamStore((state) => state.members);
  const [view, setView] = useState("open");
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(Boolean(location.state?.newTicket));
  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return tickets.filter(
      (ticket) =>
        (view === "all" || (view === "open" ? OPEN.includes(ticket.status) : !OPEN.includes(ticket.status))) &&
        (category === ALL || ticket.category === category) &&
        (!term || `${ticket.id} ${ticket.subject}`.toLowerCase().includes(term)),
    );
  }, [tickets, view, category, query]);
  const waiting = tickets.filter((ticket) => ticket.status === "Waiting for Customer").length;
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Your team";

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
          <LifeBuoy className="size-5 text-muted" aria-hidden="true" />
          Tickets
          {waiting > 0 && <span className="text-sm font-normal text-warning">{waiting} waiting for your reply</span>}
        </h2>
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden="true" />
          New ticket
        </Button>
      </header>
      <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
        <Segmented
          label="Show"
          group="ticket-view"
          options={[
            { value: "open", label: "Open" },
            { value: "done", label: "Resolved and closed" },
            { value: "all", label: "All" },
          ]}
          value={view}
          onChange={setView}
        />
        <SelectBase
          aria-label="Category"
          size="sm"
          prefix="Category"
          options={[
            { value: ALL, label: "All" },
            ...Object.entries(TICKET_CATEGORIES).map(([value, label]) => ({ value, label })),
          ]}
          value={category}
          onChange={setCategory}
          className="w-fit"
          menuClassName="w-56"
        />
        <label className="relative w-full sm:ml-auto sm:w-60">
          <span className="sr-only">Search tickets</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ticket ID or subject"
            className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
          />
        </label>
      </div>

      {loading ? (
        <ListLoading label="Loading tickets" />
      ) : failed ? (
        <ListError what="tickets" onRetry={retry} />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <LifeBuoy className="size-6 text-muted" aria-hidden="true" />
          <p className="font-semibold">{view === "open" ? "No open tickets" : "No tickets found"}</p>
          <p className="max-w-sm text-sm text-muted">
            Stuck on something? Search the help articles or open a ticket and our team will reply here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((ticket) => (
            <li key={ticket.id}>
              <button
                type="button"
                onClick={() => navigate(`/support/tickets/${ticket.id}`)}
                className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 text-left transition-colors hover:bg-surface-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-fg"
              >
                <div className="min-w-0 flex-1 basis-72">
                  <p className="truncate font-medium text-ink">{ticket.subject}</p>
                  <p className="text-xs text-muted">
                    {ticket.id} · {TICKET_CATEGORIES[ticket.category]} · {who(ticket.requestedBy)}
                  </p>
                </div>
                <span className="w-16 text-xs text-ink-soft">{ticket.priority}</span>
                <span className="w-36">
                  <TicketStatus status={ticket.status} />
                </span>
                <span className="w-28 text-xs text-muted">Updated {timeAgo(ticket.updatedAt, now).toLowerCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {creating && (
          <NewTicketModal
            user={user}
            onClose={() => setCreating(false)}
            onCreate={(values) => {
              const id = create(values, user.id);
              setCreating(false);
              navigate(`/support/tickets/${id}`, { state: { created: true } });
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

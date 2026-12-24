import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, Code2, Layers, RotateCcw, Search, Video } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { DEMO_WORKSPACES, workspaceName } from "../../../lib/demoData";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { FixedRules, Section, Segmented, Switch } from "../components/builder/parts";
import { WorkflowNav } from "../components/WorkflowNav";
import { DEMO_AGENTS, DEMO_BOOKINGS } from "../data/videoDemo";
import { AGENT_TYPES, BOOKING_STATUSES } from "../data/workflowsConfig";
import { useVideoSettings, useVideoStore } from "../stores/useVideoStore";
import { getWorkflowAccess } from "../utils/access";
import { slotTime } from "../utils/time";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const DAY = 24 * 60 * 60 * 1000;
const RANGES = [
  { value: ALL, label: "Any time" },
  { value: "upcoming", label: "Upcoming" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

function inRange(iso, range) {
  if (range === ALL) return true;
  const time = new Date(iso).getTime();
  const now = Date.now();
  if (range === "upcoming") return time >= now;
  return time <= now && time >= now - Number(range) * DAY;
}

/*
  7.15 Video KYC settings (PR-453, PR-455, PR-456) and 7.16 bookings list (PR-454). Customers book a call
  inside a workflow that has the Video KYC step; nothing here starts a call.
*/
export default function VideoKycPage() {
  const navigate = useNavigate();
  const role = useAuthStore((state) => state.user?.role);
  const access = getWorkflowAccess(role);
  const saved = useVideoSettings();
  const saveSettings = useVideoStore((state) => state.saveSettings);
  const [settings, setSettings] = useState(saved);
  const [justSaved, setJustSaved] = useState(false);
  const [filters, setFilters] = useState({ range: ALL, agentType: ALL, status: ALL, workspace: ALL });
  const [query, setQuery] = useState("");
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const readOnly = !access.canManageVideo;

  const change = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    setJustSaved(false);
  };
  const setFilter = (patch) => setFilters((current) => ({ ...current, ...patch }));
  const filtered = Object.values(filters).some((value) => value !== ALL);

  const rows = useMemo(
    () =>
      DEMO_BOOKINGS.filter(
        (item) =>
          inRange(item.slot, filters.range) &&
          (filters.agentType === ALL || item.agentType === filters.agentType) &&
          (filters.status === ALL || item.status === filters.status) &&
          (filters.workspace === ALL || item.workspace === filters.workspace) &&
          (!query.trim() ||
            `${item.id} ${item.session} ${item.ref}`.toLowerCase().includes(query.trim().toLowerCase())),
      ).sort((a, b) => new Date(b.slot) - new Date(a.slot)),
    [filters, query],
  );

  return (
    <>
      <WorkflowNav />
      <div className="flex flex-col gap-5">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Section
            title="Video KYC settings"
            description="Applies to every workflow with the Video KYC step."
            action={
              !readOnly && (
                <div className="flex items-center gap-2">
                  {dirty && (
                    <Button size="sm" variant="ghost" onClick={() => setSettings(saved)}>
                      Undo
                    </Button>
                  )}
                  <Button
                    size="sm"
                    disabled={!dirty}
                    onClick={() => {
                      saveSettings(settings);
                      setJustSaved(true);
                    }}
                  >
                    {justSaved && !dirty ? "Saved" : "Save changes"}
                  </Button>
                </div>
              )
            }
          >
            <fieldset disabled={readOnly} className="flex flex-col gap-5">
              <Switch
                label="Video KYC"
                hint="Off: workflows can't offer a video call, and the step can't be published."
                checked={settings.enabled}
                onChange={(enabled) => change({ enabled })}
                disabled={readOnly}
              />
              <div
                className={cn(
                  "flex flex-col gap-5 transition-opacity",
                  !settings.enabled && "pointer-events-none opacity-50",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Who runs the call</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Octify's AI agent, your own agents, or the customer picks.
                    </p>
                  </div>
                  <Segmented
                    label="Who runs the call"
                    group="video-agents"
                    disabled={readOnly || !settings.enabled}
                    options={[
                      { value: "ai", label: "AI agent" },
                      { value: "human", label: "Your agents" },
                      { value: "both", label: "Both" },
                    ]}
                    value={settings.agents}
                    onChange={(agents) => change({ agents })}
                  />
                </div>
                <Switch
                  label="Offer a call after an automated rejection"
                  hint="The customer can book a video call instead of starting again. The first rejection and its reason stay on record."
                  checked={settings.fallback}
                  onChange={(fallback) => change({ fallback })}
                  disabled={readOnly || !settings.enabled}
                />
                <Switch
                  label="Record calls"
                  hint="Off by default. When on, customers are told before the call starts and recordings follow your retention settings."
                  checked={settings.recording}
                  onChange={(recording) => change({ recording })}
                  disabled={readOnly || !settings.enabled}
                />
                <p className="text-xs text-muted">
                  Call times are shown to customers in their own time zone, and to your team in yours.
                </p>
              </div>
            </fieldset>
            {readOnly && <p className="mt-4 text-xs text-muted">Only admins and managers can change these settings.</p>}
          </Section>

          <Section title="Your agents" description="Connected through the Octify API.">
            {settings.agents === "ai" ? (
              <p className="text-sm text-muted">Calls are run by the AI agent. Your agents aren't used.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {DEMO_AGENTS.map((agent) => (
                  <li key={agent.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink">{agent.name}</span>
                    <Badge tone={agent.status === "Connected" ? "success" : "neutral"} dot>
                      {agent.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link
              to="/developers"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-fg hover:underline"
            >
              <Code2 className="size-4" aria-hidden="true" />
              Connect agents in Developer tools
            </Link>
          </Section>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <FixedRules
            title="How booking works"
            items={[
              "Customers see only the call types you switched on, and only free times",
              "Times show in the customer's time zone before they confirm",
              "The time is checked again on confirmation. If it was just taken, the times refresh and no second booking is made",
              "Two customers can never confirm the same last slot",
              "The call itself happens in the customer verification screens, not in this portal",
            ]}
          />
          <FixedRules
            title="When customers are offered a call"
            items={[
              "Offered: an automated rejection that's eligible, fallback is on and an agent has a free slot. The customer chooses whether to book",
              "Not offered: approvals, sessions waiting for review, fallback switched off or no free slot",
              "The first session keeps its rejection and reason. The call is linked to it as a follow-up",
              "An unfinished AI call never leads to automatic approval",
            ]}
          />
        </div>

        {!settings.enabled && saved.enabled === false && (
          <Alert tone="warning">Video KYC is off. Booked calls still take place; customers can't book new ones.</Alert>
        )}

        <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
            <h2 className="flex items-center gap-2.5 text-lg font-semibold">
              <CalendarClock className="size-5 text-muted" aria-hidden="true" />
              Bookings
              <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
            </h2>
          </header>
          <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
            <SelectBase
              aria-label="Date"
              size="sm"
              prefix="Date"
              options={RANGES}
              value={filters.range}
              onChange={(range) => setFilter({ range })}
              className="w-fit"
              menuClassName="w-48"
            />
            <SelectBase
              aria-label="Agent"
              size="sm"
              prefix="Agent"
              options={[
                { value: ALL, label: "All" },
                ...Object.entries(AGENT_TYPES).map(([value, label]) => ({ value, label })),
              ]}
              value={filters.agentType}
              onChange={(agentType) => setFilter({ agentType })}
              className="w-fit"
              menuClassName="w-44"
            />
            <SelectBase
              aria-label="Status"
              size="sm"
              prefix="Status"
              options={[
                { value: ALL, label: "All" },
                ...Object.entries(BOOKING_STATUSES).map(([value, info]) => ({ value, label: info.label })),
              ]}
              value={filters.status}
              onChange={(status) => setFilter({ status })}
              className="w-fit"
              menuClassName="w-44"
            />
            <SelectBase
              aria-label="Workspace"
              size="sm"
              prefix="Workspace"
              startIcon={<Layers className="size-4" />}
              options={[
                { value: ALL, label: "All" },
                ...DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
              ]}
              value={filters.workspace}
              onChange={(workspace) => setFilter({ workspace })}
              className="w-fit"
              menuClassName="w-56"
            />
            {filtered && (
              <button
                type="button"
                onClick={() => setFilters({ range: ALL, agentType: ALL, status: ALL, workspace: ALL })}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
            <label className="relative w-full sm:ml-auto sm:w-64">
              <span className="sr-only">Search bookings</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Booking, session or reference"
                className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
              />
            </label>
          </div>

          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
              <Video className="size-6 text-muted" aria-hidden="true" />
              <p className="font-semibold">No bookings found</p>
              <p className="max-w-sm text-sm text-muted">
                {filtered || query
                  ? "Try other filters."
                  : "Bookings appear when customers book a video call in a workflow."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="w-full text-left text-sm md:min-w-[900px]">
                <THead className="text-xs whitespace-nowrap text-muted">
                  <Tr className="border-b border-line">
                    <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                      Booking
                    </Th>
                    <Th scope="col" className="px-3 py-3 font-medium">
                      Call time
                    </Th>
                    <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                      Session
                    </Th>
                    <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                      Agent
                    </Th>
                    <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                      Workspace
                    </Th>
                    <Th scope="col" className="py-3 pr-5 pl-3 font-medium">
                      Status
                    </Th>
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {rows.map((item) => (
                    <Tr
                      key={item.id}
                      cardHref={`/workflows/video-kyc/bookings/${item.id}`}
                      onClick={() => navigate(`/workflows/video-kyc/bookings/${item.id}`)}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <Td className="py-3 pr-3 pl-5">
                        <Link
                          to={`/workflows/video-kyc/bookings/${item.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="font-mono text-[13px] font-semibold text-ink hover:underline"
                        >
                          {item.id}
                        </Link>
                        <span className="mt-0.5 block text-xs text-muted">{item.ref}</span>
                        {item.fallbackFrom && (
                          <span className="mt-1 inline-block rounded-md bg-warning-soft px-1.5 py-0.5 text-[11px] font-medium text-warning">
                            After rejection
                          </span>
                        )}
                      </Td>
                      <Td className="px-3 py-3 whitespace-nowrap">
                        <span className="text-ink">{slotTime(item.slot)}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          Customer: {slotTime(item.slot, item.customerZone)}
                        </span>
                      </Td>
                      <Td className="hidden px-3 py-3 md:table-cell">
                        <Link
                          to={`/verifications/users/${item.session}`}
                          onClick={(event) => event.stopPropagation()}
                          className="font-mono text-[13px] text-brand-fg hover:underline"
                        >
                          {item.session}
                        </Link>
                      </Td>
                      <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">
                        {AGENT_TYPES[item.agentType]}
                        {item.agent && (
                          <span className="block text-xs text-muted">
                            {DEMO_AGENTS.find((agent) => agent.id === item.agent)?.name}
                          </span>
                        )}
                      </Td>
                      <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">{workspaceName(item.workspace)}</Td>
                      <Td className="py-3 pr-5 pl-3">
                        <Badge tone={BOOKING_STATUSES[item.status].tone} dot>
                          {BOOKING_STATUSES[item.status].label}
                        </Badge>
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

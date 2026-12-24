import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Archive,
  CirclePause,
  CirclePlay,
  Copy,
  History,
  Layers,
  List,
  PencilLine,
  Plus,
  RotateCcw,
  Search,
  Workflow as WorkflowIcon,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { SelectBase } from "../../../components/ui/Select";
import { DEMO_WORKSPACES, memberName, workspaceName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useBusinessCases } from "../../business/stores/useBusinessStore";
import { useRecords } from "../../verifications/hooks/useRecords";
import { WorkflowStatusBadge } from "../components/WorkflowBadges";
import { CreateWorkflowModal, DuplicateModal, StatusModal } from "../components/WorkflowModals";
import { WorkflowNav } from "../components/WorkflowNav";
import { WORKFLOW_STATUSES } from "../data/workflowsConfig";
import { useWorkflows } from "../stores/useWorkflowsStore";
import { getWorkflowAccess } from "../utils/access";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = { value: "all", label: "All", triggerLabel: "All" };
const shortDate = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

// 7.1 Workflow list (PR-059, PR-060, PR-057).
export default function WorkflowListPage() {
  const { loading, failed, retry } = useListState();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const role = useAuthStore((state) => state.user?.role);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getWorkflowAccess(role);
  const workflows = useWorkflows();
  const records = useRecords();
  const cases = useBusinessCases();
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [createOpen, setCreateOpen] = useState(() => params.get("new") === "1");
  const [dialog, setDialog] = useState(null);

  const workspace = workspaceChoice ?? topbarWorkspace;
  const sessions = useMemo(() => {
    const counts = {};
    [...records, ...cases].forEach((item) => {
      counts[item.workflow] = (counts[item.workflow] ?? 0) + 1;
    });
    return counts;
  }, [records, cases]);

  const base = workflows.filter(
    (item) =>
      (workspace === "all" || item.workspaceId === workspace) &&
      (!query.trim() || `${item.name} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const views = [
    { id: "all", label: "All", icon: List },
    ...Object.keys(WORKFLOW_STATUSES).map((id) => ({ id, label: id })),
  ];
  const rows = (
    view === "all" ? base.filter((item) => item.status !== "Archived") : base.filter((item) => item.status === view)
  ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const closeCreate = () => {
    setCreateOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  const actions = (item) => [
    {
      label: access.canEdit && item.status !== "Archived" ? "Edit" : "Open",
      icon: PencilLine,
      onSelect: () => navigate(`/workflows/${item.id}`),
    },
    { label: "Duplicate", icon: Copy, onSelect: () => setDialog({ type: "duplicate", item }), hidden: !access.canEdit },
    {
      label: "Version history",
      icon: History,
      onSelect: () => navigate(`/workflows/${item.id}/versions`),
      hidden: !item.versions.length,
    },
    {
      label: "Deactivate",
      icon: CirclePause,
      onSelect: () => setDialog({ type: "deactivate", item }),
      hidden: !access.canChangeStatus || item.status !== "Published",
    },
    {
      label: "Reactivate",
      icon: CirclePlay,
      onSelect: () => setDialog({ type: item.versions.length ? "reactivate" : "restoreDraft", item }),
      hidden: !access.canChangeStatus || !["Inactive", "Archived"].includes(item.status),
    },
    {
      label: "Archive",
      icon: Archive,
      danger: true,
      onSelect: () => setDialog({ type: "archive", item }),
      hidden: !access.canChangeStatus || item.status === "Archived",
    },
  ];

  return (
    <>
      <WorkflowNav />
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <WorkflowIcon className="size-5 text-muted" aria-hidden="true" />
            Workflows
            <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(base.length)}</span>
          </h1>
          {access.canEdit && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className={buttonClasses({ size: "sm", className: "ml-auto h-9 px-4 text-sm" })}
            >
              <Plus className="size-4" aria-hidden="true" />
              Create workflow
            </button>
          )}
        </header>

        <nav
          aria-label="Views"
          className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4"
        >
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-pressed={view === item.id}
              className={cn(
                "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
                view === item.id ? "font-semibold text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {view === item.id && <TabIndicator group="workflow-views" variant="pill" />}
              {item.icon && <item.icon className="size-4" aria-hidden="true" />}
              {item.label}
              <span className="text-muted tabular-nums">
                {item.id === "all"
                  ? base.filter((row) => row.status !== "Archived").length
                  : base.filter((row) => row.status === item.id).length}
              </span>
            </button>
          ))}
        </nav>

        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Workspace"
            size="sm"
            prefix="Workspace"
            startIcon={<Layers className="size-4" />}
            options={[
              { ...ALL, label: "All workspaces" },
              ...DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={workspace}
            onChange={setWorkspaceChoice}
            className="w-fit max-w-full"
            menuClassName="w-56"
          />
          {workspaceChoice !== null && (
            <button
              type="button"
              onClick={() => setWorkspaceChoice(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <label className="relative w-full sm:ml-auto sm:w-72">
            <span className="sr-only">Search workflows</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search workflows"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        {loading ? (
          <ListLoading label="Loading workflows" />
        ) : failed ? (
          <ListError what="workflows" onRetry={retry} />
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
            <WorkflowIcon className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{base.length ? "No workflows in this view" : "No workflows yet"}</p>
            <p className="max-w-sm text-sm text-muted">
              {base.length
                ? "Try another view or workspace."
                : "A workflow decides which checks a customer goes through. Create one to start verifying."}
            </p>
            {!base.length && access.canEdit && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className={buttonClasses({ size: "sm", className: "mt-2" })}
              >
                <Plus className="size-4" aria-hidden="true" />
                Create workflow
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[980px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Workflow
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Type
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Version
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Steps
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Countries
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 text-right font-medium md:table-cell">
                    Sessions
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Last updated
                  </Th>
                  <Th scope="col" className="py-3 pr-4 pl-3">
                    <span className="sr-only">Actions</span>
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((item) => (
                  <Tr
                    key={item.id}
                    cardHref={`/workflows/${item.id}`}
                    onClick={() => navigate(`/workflows/${item.id}`)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <Td className="py-3 pr-3 pl-5">
                      <Link
                        to={`/workflows/${item.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="font-semibold text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <span className="mt-0.5 block max-w-sm truncate text-xs text-muted">
                        {item.description || "No description"} · {workspaceName(item.workspaceId)}
                      </span>
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {item.type === "kyb" ? "Business" : "Customer"}
                    </Td>
                    <Td className="px-3 py-3 whitespace-nowrap">
                      <WorkflowStatusBadge status={item.status} />
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {item.version ? `v${item.version}` : "—"}
                      {item.draft && (
                        <span className="ml-1.5 rounded-md bg-surface-muted px-1.5 py-0.5 text-xs text-muted">
                          v{item.version + 1} draft
                        </span>
                      )}
                    </Td>
                    <Td className="hidden px-3 py-3 text-ink-soft tabular-nums md:table-cell">
                      {(item.draft?.config ?? item.config).steps.length}
                    </Td>
                    <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">
                      {(item.draft?.config ?? item.config).countries.join(", ") || "—"}
                    </Td>
                    <Td className="hidden px-3 py-3 text-right text-ink-soft tabular-nums md:table-cell">
                      {formatNumber(sessions[item.id] ?? 0)}
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {shortDate(item.updatedAt)}
                      <span className="block text-xs text-muted">{memberName(item.updatedBy)}</span>
                    </Td>
                    <Td className="py-3 pr-4 pl-3 text-right">
                      <ActionMenu items={actions(item)} label={`Actions for ${item.name}`} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        <footer className="border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          {view === "all" ? "Archived workflows are under the Archived view. " : ""}Only Published workflows can start
          new sessions.
        </footer>
      </section>

      <AnimatePresence>
        {createOpen && (
          <CreateWorkflowModal
            workspace={workspace === "all" ? topbarWorkspace : workspace}
            workflows={workflows}
            onClose={closeCreate}
            onCreated={(id) => navigate(`/workflows/${id}`)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "duplicate" && (
          <DuplicateModal
            workflow={dialog.item}
            onClose={() => setDialog(null)}
            onDone={(id) => navigate(`/workflows/${id}`)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog && dialog.type !== "duplicate" && (
          <StatusModal workflow={dialog.item} action={dialog.type} onClose={() => setDialog(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../components/motion/Animated";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TablePager } from "../../../components/ui/TablePager";
import { useListState } from "../../../hooks/useListState";
import { usePagination } from "../../../hooks/usePagination";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { BulkBar, BulkDialog } from "../components/BulkActions";
import { ExportModal } from "../components/ExportModal";
import { ListFilters } from "../components/list/ListFilters";
import { ListHeader } from "../components/list/ListHeader";
import { NoMatches, NoRecords } from "../components/list/ListEmpty";
import { DEFAULT_FILTERS, VIEWS } from "../components/list/listViews";
import { QuickViewPanel } from "../components/list/QuickViewPanel";
import { SessionsTable } from "../components/list/SessionsTable";
import { ViewTabs } from "../components/list/ViewTabs";
import { NewSessionModal } from "../components/NewSessionModal";
import { SESSION_STATUSES } from "../data/verificationsConfig";
import { useRecords } from "../hooks/useRecords";
import { getVerificationAccess } from "../utils/access";
import { filterRecords } from "../utils/records";

const inView = (view, records) =>
  view.statuses ? records.filter((record) => view.statuses.includes(record.status)) : records;

// 5.1 Verifications list (PR-198, PR-199): status views, filters, search and a read-only quick view.
export default function VerificationsListPage() {
  const { loading, failed, retry } = useListState();
  const role = useAuthStore((state) => state.user?.role);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getVerificationAccess(role);
  const records = useRecords();
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(() => params.get("new") === "1");
  const creating = createOpen && access.canCreate;
  const reverifyFrom = records.find((record) => record.id === params.get("reverify"));
  // Opening is local state so the dialog appears at once; ?new=1 only opens it when arriving from another page.
  const closeCreate = () => {
    setCreateOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  const [view, setView] = useState("all");
  // The Dashboard status strip links here with ?status=, so the list opens already filtered.
  const [filters, setFilters] = useState(() => {
    const status = params.get("status");
    return { ...DEFAULT_FILTERS, status: SESSION_STATUSES[status] ? status : "all" };
  });
  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [newestFirst, setNewestFirst] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [panelId, setPanelId] = useState(null);
  const [selected, setSelected] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [bulkAction, setBulkAction] = useState(null);

  const workspace = workspaceChoice ?? topbarWorkspace;
  // No records at all in this workspace (PRD 60.5), as opposed to none matching the filters.
  const noRecords = !records.some((record) => workspace === "all" || record.workspace === workspace);
  const base = filterRecords(records, { ...filters, workspace }, access);
  const counts = Object.fromEntries(VIEWS.map((item) => [item.id, inView(item, base).length]));
  const rows = [
    ...inView(
      VIEWS.find((item) => item.id === view),
      base,
    ),
  ].sort((a, b) => (newestFirst ? -1 : 1) * (new Date(a.createdAt) - new Date(b.createdAt)));
  const pager = usePagination(rows, JSON.stringify([view, filters, workspace]));
  const { shown } = pager;
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) || workspaceChoice !== null;
  const panelIndex = rows.findIndex((record) => record.id === panelId);
  const panelRecord = rows[panelIndex];

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setWorkspaceChoice(null);
  };
  const openPanel = (id) => {
    setActiveId(id);
    setPanelId(id);
  };
  const allOnPage = shown.length > 0 && shown.every((record) => selected.includes(record.id));
  const toggleAll = () =>
    setSelected((current) =>
      allOnPage
        ? current.filter((id) => !shown.some((record) => record.id === id))
        : [...new Set([...current, ...shown.map((record) => record.id)])],
    );

  const listBody = () => {
    if (loading) return <ListLoading label="Loading verifications" />;
    if (failed) return <ListError what="verifications" onRetry={retry} />;
    if (noRecords) return <NoRecords canCreate={access.canCreate} onCreate={() => setCreateOpen(true)} />;
    if (!rows.length)
      return (
        <NoMatches
          restingReview={view === "review" && !changed}
          changed={changed}
          showAllView={view !== "all"}
          onReset={reset}
          onShowAll={() => setView("all")}
        />
      );
    return (
      <SessionsTable
        rows={shown}
        compact={Boolean(panelRecord)}
        activeId={panelId ?? activeId}
        onOpen={openPanel}
        selected={selected}
        onSelect={(id, checked) =>
          setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))
        }
        allOnPage={allOnPage}
        onToggleAll={toggleAll}
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((value) => !value)}
        access={access}
      />
    );
  };

  return (
    <>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <ListHeader
          total={base.length}
          access={access}
          canExport={rows.length > 0}
          selectedCount={selected.length}
          onExport={() => setExporting(true)}
          onCreate={() => setCreateOpen(true)}
        />
        <ViewTabs view={view} counts={counts} onChange={setView} />
        <ListFilters
          filters={filters}
          onFilter={(key, value) => setFilters((state) => ({ ...state, [key]: value }))}
          workspace={workspace}
          onWorkspace={setWorkspaceChoice}
          workspaceChosen={workspaceChoice !== null}
          changed={changed}
          onReset={reset}
          access={access}
        />

        <AnimatePresence initial={false}>
          {selected.length > 0 && (
            <AnimatedCollapse>
              <BulkBar
                count={selected.length}
                allOnPage={allOnPage}
                onToggleAll={toggleAll}
                access={access}
                onAction={(action) => (action === "export" ? setExporting(true) : setBulkAction(action))}
                onClear={() => setSelected([])}
              />
            </AnimatedCollapse>
          )}
        </AnimatePresence>

        <div className="flex min-h-[28rem] items-stretch lg:h-[max(28rem,calc(100dvh-25rem))]">
          <div
            className={cn(
              "min-w-0 flex-1 lg:overflow-y-auto",
              panelRecord && "lg:max-w-[46%] lg:border-r lg:border-line",
            )}
          >
            {listBody()}
          </div>
          {panelRecord && (
            <QuickViewPanel
              record={panelRecord}
              index={panelIndex}
              total={rows.length}
              access={access}
              onMove={(step) => {
                const next = rows[panelIndex + step];
                if (next) openPanel(next.id);
              }}
              onClose={() => setPanelId(null)}
            />
          )}
        </div>

        <TablePager
          pager={pager}
          label="Verification pages"
          note={`sorted by created, ${newestFirst ? "newest" : "oldest"} first`}
        />
      </section>

      <AnimatePresence>
        {bulkAction && (
          <BulkDialog
            action={bulkAction}
            records={records.filter((record) => selected.includes(record.id))}
            onClose={() => setBulkAction(null)}
            onDone={() => {
              setBulkAction(null);
              setSelected([]);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{creating && <NewSessionModal previous={reverifyFrom} onClose={closeCreate} />}</AnimatePresence>
      <AnimatePresence>
        {exporting && (
          <ExportModal
            scope={
              selected.length
                ? "Selected sessions"
                : changed || view !== "all"
                  ? "Sessions in this view"
                  : "All sessions in this view"
            }
            count={selected.length || rows.length}
            access={access}
            onClose={() => setExporting(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

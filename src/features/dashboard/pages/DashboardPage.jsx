import { useState } from "react";
import {
  CalendarDays,
  CircleDot,
  FlaskConical,
  Globe,
  History,
  Layers,
  RotateCcw,
  ScanFace,
  Workflow,
} from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { SelectBase } from "../../../components/ui/Select";
import { Skeleton } from "../../../components/ui/Skeleton";
import { ErrorBox } from "../../../components/ui/StatusViews";
import { useResource } from "../../../hooks/useResource";
import { DEMO_WORKSPACES } from "../../../lib/demoData";
import { useWalletStore } from "../../billing/stores/useWalletStore";
import { formatDuration, formatNumber } from "../../../lib/formatters";
import { canAccess } from "../../../lib/permissions";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { AlertsPanel } from "../components/AlertsPanel";
import { FunnelBars } from "../../../components/charts/FunnelBars";
import { EmptyDashboard } from "../components/EmptyDashboard";
import { KpiTile } from "../../../components/charts/KpiTile";
import { QuickActions } from "../components/QuickActions";
import { RankedBars } from "../../../components/charts/RankedBars";
import { useRecentNotifications } from "../../notifications/hooks/useNotifications";
import { RecentNotifications } from "../components/RecentNotifications";
import { RecentSessions } from "../components/RecentSessions";
import { RiskOverview } from "../components/RiskOverview";
import { SetupChecklist } from "../components/SetupChecklist";
import { StatusDonut } from "../components/StatusDonut";
import { StatusStrip } from "../components/StatusStrip";
import { TrendChart } from "../../../components/charts/TrendChart";
import { WalletSpending } from "../components/WalletSpending";
import {
  ALL,
  COMPARE_OPTIONS,
  COUNTRY_OPTIONS,
  DEFAULT_FILTERS,
  buildAlerts,
  DEMO_CHECKLIST,
  DEMO_RECENT_SESSIONS,
  RANGE_OPTIONS,
  SERVICE_OPTIONS,
  STATUS_OPTIONS,
  WORKFLOW_OPTIONS,
  filterRecentSessions,
  getWorkspaceOptions,
} from "../data/dashboardDemo";
import { dashboardMockService } from "../data/dashboardMockService";

const loadOverview = (key) => dashboardMockService.getOverview(key);

function change(now, before) {
  if (now == null || !before) return undefined;
  return (now - before) / before;
}

const asPercent = (fraction) => (fraction == null ? "—" : `${(fraction * 100).toFixed(1)}%`);

function Panel({ title, description, action, children, className }) {
  return (
    <section className={cn("min-w-0 rounded-2xl border border-line bg-surface shadow-card", className)}>
      <CardHeader title={title} description={description} action={action} />
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}

function ChartEmpty({ children = "No sessions match these filters." }) {
  return <p className="grid h-40 place-items-center text-center text-sm text-muted">{children}</p>;
}

function KpiSkeletons() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-label="Loading dashboard">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="rounded-xl border border-line bg-surface px-5 py-4">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="mt-3 h-7 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const available = useWalletStore((state) => state.available);
  const reserved = useWalletStore((state) => state.reserved);
  const lowBalanceAlert = useWalletStore((state) => state.settings.lowBalanceAlert);
  const wallet = { available, reserved, lowBalanceAlert };
  const alerts = buildAlerts(wallet);
  const recentNotifications = useRecentNotifications();
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [retry, setRetry] = useState(0);
  const [emptyPreview, setEmptyPreview] = useState(false);
  const [compare, setCompare] = useState("previous");

  const canSeeSessions = canAccess(role, "verifications") || canAccess(role, "review");
  const canSeeWorkflows = canSeeSessions || canAccess(role, "workflows");
  const canSeeAllWorkspaces = canAccess(role, "workspaces");
  const canSeeWallet = canAccess(role, "billing");
  const workspaceOptions = getWorkspaceOptions(canSeeAllWorkspaces);

  const workspace =
    workspaceChoice && workspaceOptions.some((option) => option.value === workspaceChoice)
      ? workspaceChoice
      : topbarWorkspace;
  const active = {
    range: filters.range,
    workspace,
    workflow: canSeeWorkflows ? filters.workflow : ALL,
    country: canSeeSessions ? filters.country : ALL,
    service: canSeeSessions ? filters.service : ALL,
    status: canSeeSessions ? filters.status : ALL,
  };
  const filtered = active.workflow !== ALL || active.country !== ALL || active.service !== ALL || active.status !== ALL;

  const setFilter = (key) => (value) => setFilters((current) => ({ ...current, [key]: value }));
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setWorkspaceChoice(null);
  };

  const { data, error, loading } = useResource(loadOverview, JSON.stringify({ ...active, emptyPreview, retry }));
  const ready = !loading && !!data;
  const rangeLabel = RANGE_OPTIONS.find((option) => option.value === active.range)?.label.toLowerCase();
  const workspaceName =
    workspace === ALL ? "all workspaces" : DEMO_WORKSPACES.find((item) => item.id === workspace)?.name;
  const recentSessions = filterRecentSessions(DEMO_RECENT_SESSIONS, active);
  const loadingBlock = (height) => <Skeleton className={cn("w-full", height)} />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Dashboard</h1>

      {/* Filters (PR-042) */}
      <div role="group" aria-label="Dashboard filters" className="flex flex-wrap items-center gap-2">
        <div className="contents">
          <SelectBase
            aria-label="Date range"
            size="sm"
            options={RANGE_OPTIONS}
            value={active.range}
            onChange={setFilter("range")}
            startIcon={<CalendarDays className="size-4" />}
            className="w-fit max-w-full"
          />
          <SelectBase
            aria-label="Compare with"
            size="sm"
            options={COMPARE_OPTIONS}
            value={compare}
            onChange={setCompare}
            startIcon={<History className="size-4" />}
            className="w-fit max-w-full"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Workspace filter"
            size="sm"
            options={workspaceOptions}
            value={workspace}
            onChange={setWorkspaceChoice}
            prefix="Workspace"
            startIcon={<Layers className="size-4" />}
            className="w-fit max-w-full"
            menuClassName="w-56 max-w-[calc(100vw-2rem)]"
          />
          {canSeeWorkflows && (
            <SelectBase
              aria-label="Workflow"
              size="sm"
              options={WORKFLOW_OPTIONS}
              value={active.workflow}
              onChange={setFilter("workflow")}
              prefix="Workflow"
              startIcon={<Workflow className="size-4" />}
              className="w-fit max-w-full"
              menuClassName="w-56 max-w-[calc(100vw-2rem)]"
            />
          )}
          {canSeeSessions && (
            <>
              <SelectBase
                aria-label="Country"
                size="sm"
                searchable
                options={COUNTRY_OPTIONS}
                value={active.country}
                onChange={setFilter("country")}
                prefix="Country"
                startIcon={<Globe className="size-4" />}
                className="w-fit max-w-full"
                menuClassName="w-56 max-w-[calc(100vw-2rem)]"
              />
              <SelectBase
                aria-label="Verification service"
                size="sm"
                options={SERVICE_OPTIONS}
                value={active.service}
                onChange={setFilter("service")}
                prefix="Service"
                startIcon={<ScanFace className="size-4" />}
                className="w-fit max-w-full"
                menuClassName="w-64 max-w-[calc(100vw-2rem)]"
              />
              <SelectBase
                aria-label="Verification status"
                size="sm"
                options={STATUS_OPTIONS}
                value={active.status}
                onChange={setFilter("status")}
                prefix="Status"
                startIcon={<CircleDot className="size-4" />}
                className="w-fit max-w-full"
                menuClassName="w-60 max-w-[calc(100vw-2rem)]"
              />
            </>
          )}
        </div>
        {import.meta.env.DEV && (
          <button
            type="button"
            onClick={() => setEmptyPreview((value) => !value)}
            className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 text-xs font-medium text-muted hover:text-ink"
          >
            <FlaskConical className="size-3.5" aria-hidden="true" />
            {emptyPreview ? "Show demo data" : "Preview empty account"}
          </button>
        )}
        {(filtered || workspaceChoice) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>

      <SetupChecklist steps={DEMO_CHECKLIST} />

      {error ? (
        <ErrorBox message="We couldn't load your dashboard." onRetry={() => setRetry((value) => value + 1)} />
      ) : ready && !data.workspaceHasData ? (
        <>
          <EmptyDashboard role={role} workspaceName={workspaceName} />
          <div className="grid gap-6 lg:grid-cols-3">
            <QuickActions />
            <AlertsPanel alerts={alerts} />
            <RecentNotifications notifications={recentNotifications} />
          </div>
        </>
      ) : (
        <>
          {!ready ? (
            <KpiSkeletons />
          ) : (
            <div className="flex flex-col gap-3">
              <section aria-label="Key metrics" className="rounded-2xl border border-line bg-surface p-3 sm:p-4">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <KpiTile
                    label="Total sessions"
                    value={formatNumber(data.current.total)}
                    change={change(data.current.total, data.previous.total)}
                    hint={`${formatNumber(data.current.started)} started by customers`}
                  />
                  <KpiTile
                    label="Success rate"
                    value={asPercent(data.current.successRate)}
                    change={change(data.current.successRate, data.previous.successRate)}
                    hint="Approved out of approved and rejected"
                  />
                  <KpiTile
                    label="Completion rate"
                    value={asPercent(data.current.completionRate)}
                    change={change(data.current.completionRate, data.previous.completionRate)}
                    hint="Submitted out of started"
                  />
                  <KpiTile
                    label="Avg. time"
                    value={data.current.avgSeconds == null ? "—" : formatDuration(data.current.avgSeconds)}
                    change={change(data.current.avgSeconds, data.previous.avgSeconds)}
                    goodWhen="down"
                    hint="Link opened to submitted (min:sec)"
                  />
                </div>
                <div className="px-2 pt-6 pb-2 sm:px-3">
                  <h2 className="flex flex-wrap items-baseline gap-x-2 text-[15px] font-semibold">
                    Completed sessions per day
                    <span className="text-sm font-normal text-muted">{rangeLabel}</span>
                  </h2>
                  <div className="mt-3">
                    {data.current.finished === 0 ? (
                      <ChartEmpty>No completed sessions match these filters.</ChartEmpty>
                    ) : (
                      <TrendChart
                        label={`Completed sessions per day, ${rangeLabel}`}
                        labels={data.trend.labels}
                        current={data.trend.current}
                        currentRange={data.trend.currentRange}
                        compare={
                          compare === "none" ? null : compare === "lastYear" ? data.trend.lastYear : data.trend.previous
                        }
                        compareRange={compare === "lastYear" ? data.trend.lastYearRange : data.trend.previousRange}
                      />
                    )}
                  </div>
                </div>
              </section>
              <StatusStrip totals={data.current} linkable={canAccess(role, "verifications")} />
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-2 lg:[&>:last-child]:flex-1">
              <div className="grid gap-6 xl:grid-cols-2">
                <Panel title="Status distribution" description="Every session in the period.">
                  {!ready ? (
                    loadingBlock("h-40")
                  ) : data.current.total === 0 ? (
                    <ChartEmpty />
                  ) : (
                    <StatusDonut totals={data.current} />
                  )}
                </Panel>
                <Panel title="Customer drop-off" description="Where customers stop before submitting.">
                  {!ready ? (
                    loadingBlock("h-40")
                  ) : data.current.started === 0 ? (
                    <ChartEmpty />
                  ) : (
                    <FunnelBars steps={data.dropoff} />
                  )}
                </Panel>
              </div>

              {canSeeSessions && (
                <div className="grid gap-6 xl:grid-cols-2">
                  <Panel title="By country" description="Sessions by document country.">
                    {!ready ? (
                      loadingBlock("h-40")
                    ) : data.current.total === 0 ? (
                      <ChartEmpty />
                    ) : (
                      <RankedBars items={data.countries} unit="sessions" />
                    )}
                  </Panel>
                  <Panel title="By service" description="Share of started sessions that used each service.">
                    {!ready ? (
                      loadingBlock("h-40")
                    ) : data.current.started === 0 ? (
                      <ChartEmpty />
                    ) : (
                      <RankedBars items={data.services} shareOf={data.current.started} unit="uses" />
                    )}
                  </Panel>
                </div>
              )}

              {canSeeSessions && (
                <Panel title="Fraud & risk" description="Risk level and the most common signals in finished sessions.">
                  {!ready ? (
                    loadingBlock("h-48")
                  ) : data.current.finished === 0 ? (
                    <ChartEmpty>No finished sessions to score yet.</ChartEmpty>
                  ) : (
                    <RiskOverview risk={data.risk} />
                  )}
                </Panel>
              )}
              {canAccess(role, "verifications") && <RecentSessions sessions={recentSessions} />}
            </div>

            <div className="flex min-w-0 flex-col gap-6 lg:[&>:last-child]:flex-1">
              <AlertsPanel alerts={alerts} />
              <QuickActions reviewWaiting={data?.reviewQueue.waiting} />
              {canSeeWallet &&
                (ready ? (
                  <WalletSpending wallet={wallet} spending={data.spending} rangeLabel={rangeLabel} />
                ) : (
                  loadingBlock("h-72 rounded-2xl")
                ))}
              <RecentNotifications notifications={recentNotifications} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

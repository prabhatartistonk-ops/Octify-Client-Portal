import { useState } from "react";
import { Activity, CircleCheckBig, FlaskConical, Gauge, RotateCcw, Timer } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";
import { SelectBase } from "../../../components/ui/Select";
import { Skeleton } from "../../../components/ui/Skeleton";
import { ErrorBox } from "../../../components/ui/StatusViews";
import { useResource } from "../../../hooks/useResource";
import { DEMO_WALLET, DEMO_WORKSPACES } from "../../../lib/demoData";
import { formatDuration, formatNumber } from "../../../lib/formatters";
import { canAccess } from "../../../lib/permissions";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { AlertsPanel } from "../components/AlertsPanel";
import { DropoffFunnel } from "../components/DropoffFunnel";
import { EmptyDashboard } from "../components/EmptyDashboard";
import { KpiTile } from "../components/KpiTile";
import { QuickActions } from "../components/QuickActions";
import { RankedBars } from "../components/RankedBars";
import { RecentNotifications } from "../components/RecentNotifications";
import { RecentSessions } from "../components/RecentSessions";
import { RiskOverview } from "../components/RiskOverview";
import { SetupChecklist } from "../components/SetupChecklist";
import { StatusDonut } from "../components/StatusDonut";
import { StatusStrip } from "../components/StatusStrip";
import { VolumeChart } from "../components/VolumeChart";
import { WalletSpending } from "../components/WalletSpending";
import {
  ALL,
  COUNTRY_OPTIONS,
  DEFAULT_FILTERS,
  DEMO_ALERTS,
  DEMO_CHECKLIST,
  DEMO_NOTIFICATIONS,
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

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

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
        <div key={index} className="rounded-2xl border border-line bg-surface p-5">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="mt-5 h-8 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const environment = useWorkspaceStore((state) => state.environment);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  
  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [retry, setRetry] = useState(0);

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

  const { data, error, loading } = useResource(loadOverview, JSON.stringify({ ...active, retry }));
  const ready = !loading && !!data;
  const rangeLabel = RANGE_OPTIONS.find((option) => option.value === active.range)?.label.toLowerCase();
  const workspaceName =
    workspace === ALL ? "all workspaces" : DEMO_WORKSPACES.find((item) => item.id === workspace)?.name;
  const firstName = user?.name?.split(" ")[0];
  const recentSessions = filterRecentSessions(DEMO_RECENT_SESSIONS, active);
  const trend = (field) =>
    data?.series.map((row) => (field === "total" ? row.approved + row.review + row.rejected : row[field]));
  const loadingBlock = (height) => <Skeleton className={cn("w-full", height)} />;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-sm font-medium text-muted">
          {environment === "sandbox" ? (
            <>
              <FlaskConical className="size-4 text-sandbox" aria-hidden="true" />
              Sandbox data
            </>
          ) : (
            <>
              <span className="size-2 rounded-full bg-success" aria-hidden="true" />
              Production data
            </>
          )}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {greeting()}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="text-muted">
          Verification activity in <span className="font-medium text-ink-soft">{workspaceName}</span>, {rangeLabel}.
        </p>
      </div>
      {/* Filters (PR-042) */}
      <div
        role="group"
        aria-label="Dashboard filters"
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 shadow-card lg:flex-row lg:items-center"
      >
        <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          <SelectBase
            aria-label="Date range"
            size="sm"
            options={RANGE_OPTIONS}
            value={active.range}
            onChange={setFilter("range")}
          />
          <SelectBase
            aria-label="Workspace filter"
            size="sm"
            options={workspaceOptions}
            value={workspace}
            onChange={setWorkspaceChoice}
            menuClassName="w-56 max-w-[calc(100vw-2rem)]"
          />
          {canSeeWorkflows && (
            <SelectBase
              aria-label="Workflow"
              size="sm"
              options={WORKFLOW_OPTIONS}
              value={active.workflow}
              onChange={setFilter("workflow")}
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
                menuClassName="w-56 max-w-[calc(100vw-2rem)]"
              />
              <SelectBase
                aria-label="Verification service"
                size="sm"
                options={SERVICE_OPTIONS}
                value={active.service}
                onChange={setFilter("service")}
                menuClassName="w-64 max-w-[calc(100vw-2rem)]"
                align="right"
              />
              <SelectBase
                aria-label="Verification status"
                size="sm"
                options={STATUS_OPTIONS}
                value={active.status}
                onChange={setFilter("status")}
                menuClassName="w-60 max-w-[calc(100vw-2rem)]"
                align="right"
              />
            </>
          )}
        </div>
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
            <AlertsPanel alerts={DEMO_ALERTS} />
            <RecentNotifications notifications={DEMO_NOTIFICATIONS} />
          </div>
        </>
      ) : (
        <>
          {!ready ? (
            <KpiSkeletons />
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiTile
                  icon={Activity}
                  label="Total sessions"
                  value={formatNumber(data.current.total)}
                  change={change(data.current.total, data.previous.total)}
                  trend={trend("total")}
                  hint={`${formatNumber(data.current.started)} started by customers`}
                />
                <KpiTile
                  icon={CircleCheckBig}
                  tone="success"
                  label="Success rate"
                  value={asPercent(data.current.successRate)}
                  change={change(data.current.successRate, data.previous.successRate)}
                  trend={trend("approved")}
                  hint="Approved out of approved + rejected"
                />
                <KpiTile
                  icon={Gauge}
                  tone="info"
                  label="Completion rate"
                  value={asPercent(data.current.completionRate)}
                  change={change(data.current.completionRate, data.previous.completionRate)}
                  hint="Submitted out of started"
                />
                <KpiTile
                  icon={Timer}
                  tone="warning"
                  label="Avg. time"
                  value={data.current.avgSeconds == null ? "—" : formatDuration(data.current.avgSeconds)}
                  change={change(data.current.avgSeconds, data.previous.avgSeconds)}
                  goodWhen="down"
                  hint="Link opened to submitted (min:sec)"
                />
              </div>
              <StatusStrip totals={data.current} linkable={canAccess(role, "verifications")} />
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
              <Panel title="Verification volume" description={`Completed sessions by outcome, ${rangeLabel}.`}>
                {!ready ? (
                  loadingBlock("h-64")
                ) : data.current.finished === 0 ? (
                  <ChartEmpty>No completed sessions match these filters.</ChartEmpty>
                ) : (
                  <VolumeChart series={data.series} />
                )}
              </Panel>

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
                    <DropoffFunnel steps={data.dropoff} />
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
                      <RankedBars items={data.countries} />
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
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <AlertsPanel alerts={DEMO_ALERTS} />
              <QuickActions reviewWaiting={data?.reviewQueue.waiting} />
              {canSeeWallet &&
                (ready ? (
                  <WalletSpending wallet={DEMO_WALLET} spending={data.spending} rangeLabel={rangeLabel} />
                ) : (
                  loadingBlock("h-72 rounded-2xl")
                ))}
              <RecentNotifications notifications={DEMO_NOTIFICATIONS} />
            </div>
          </div>
          {canAccess(role, "verifications") && <RecentSessions sessions={recentSessions} />}
        </>
      )}
    </div>
  );
}
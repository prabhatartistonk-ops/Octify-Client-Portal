import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Lock, Plus, Webhook } from "lucide-react";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { FixedRules } from "../../workflows/components/builder/parts";
import { EnvBadge } from "../components/DevParts";
import { useEndpointActions, useEndpointDialogs } from "../components/EndpointDialogs";
import { DeliveriesList } from "../components/DeliveriesList";
import { RETRY_POLICY } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { deliveryRate } from "../utils/dev";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { useT } from "../../../hooks/useT";

function SubNav() {
  const t = useT();
  return (
    <nav aria-label="Webhook pages" className="flex gap-1 border-b border-line">
      {[
        { to: "/developers/webhooks", label: "Endpoints", end: true },
        { to: "/developers/webhooks/deliveries", label: "Deliveries" },
      ].map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              "relative -mb-px px-4 py-2.5 text-sm font-semibold transition-colors",
              isActive ? "text-ink" : "text-muted hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              {t(tab.label)}
              {isActive && <TabIndicator group="webhook-pages" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

// 10.5 and 10.6: endpoints, and the delivery log with replay.
export default function WebhooksPage({ view }) {
  return (
    <div className="flex flex-col gap-5">
      <SubNav />
      {view === "deliveries" ? <DeliveriesList /> : <EndpointsList />}
    </div>
  );
}

/*
  10.5 Webhook endpoints (PR-231 to PR-236, PR-239, PR-240): where events go, which events, and how each
  endpoint is doing. Signing secrets are shown once.
*/
function EndpointsList() {
  const { loading, failed, retry } = useListState();
  const navigate = useNavigate();
  const { environment, productionReady, canManage } = useDevContext();
  const endpoints = useDevStore((state) => state.endpoints);
  const deliveries = useDevStore((state) => state.deliveries);
  const [env, setEnv] = useState(environment);
  const { open, modals } = useEndpointDialogs();
  const actions = useEndpointActions(open, navigate, canManage);
  const rows = endpoints.filter((item) => item.environment === env);

  return (
    <>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <Webhook className="size-5 text-muted" aria-hidden="true" />
            Endpoints
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          <SelectBase
            aria-label="Environment"
            size="sm"
            prefix="Environment"
            options={[
              { value: "sandbox", label: "Sandbox" },
              { value: "production", label: "Production" },
            ]}
            value={env}
            onChange={setEnv}
            className="w-fit"
            menuClassName="w-44"
          />
          {canManage && (
            <Button size="sm" onClick={() => open({ type: "form" })}>
              <Plus className="size-4" aria-hidden="true" />
              Add endpoint
            </Button>
          )}
        </header>
        {loading ? (
          <ListLoading label="Loading webhooks" />
        ) : failed ? (
          <ListError what="webhook endpoints" onRetry={retry} />
        ) : env === "production" && !productionReady ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Lock className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">Production webhooks aren't available yet</p>
            <p className="max-w-sm text-sm text-muted">Add them once your company reaches Production Active.</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Webhook className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">No endpoints yet</p>
            <p className="max-w-sm text-sm text-muted">
              Add an endpoint to get session results on your server as they happen.
            </p>
            {canManage && (
              <Button size="sm" className="mt-2" onClick={() => open({ type: "form" })}>
                <Plus className="size-4" aria-hidden="true" />
                Add your first endpoint
              </Button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((endpoint) => {
              const rate = deliveryRate(deliveries, endpoint.id);
              const last = deliveries.find((item) => item.endpoint === endpoint.id);
              return (
                <li key={endpoint.id} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/developers/webhooks/${endpoint.id}`}
                        className="text-sm font-semibold text-ink hover:underline"
                      >
                        {endpoint.name}
                      </Link>
                      {endpoint.status === "Active" ? (
                        <Badge tone="success" dot>
                          Active
                        </Badge>
                      ) : (
                        <Badge dot>Off</Badge>
                      )}
                      <EnvBadge environment={endpoint.environment} />
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted">{endpoint.url}</p>
                    <p className="mt-1 text-xs text-muted">
                      {workspaceName(endpoint.workspace)} · {endpoint.events.length}{" "}
                      {endpoint.events.length === 1 ? "event" : "events"}
                      {last && ` · last sent ${formatDateTime(last.at)}`}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        rate == null
                          ? "text-muted"
                          : rate >= 95
                            ? "text-success"
                            : rate >= 70
                              ? "text-warning"
                              : "text-danger",
                      )}
                    >
                      {rate == null ? "—" : `${rate}%`}
                    </p>
                    <p className="text-xs text-muted">delivered, 24 h</p>
                  </div>
                  <ActionMenu label={`Actions for ${endpoint.name}`} items={actions(endpoint)} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <FixedRules
        title="How deliveries work"
        items={[
          "Every event is signed. Check the Octify-Signature header with your signing secret to confirm it came from Octify, wasn't changed and isn't old",
          `A delivery succeeds when your server answers with a 2xx within ${RETRY_POLICY.timeout} seconds`,
          `Failed deliveries are retried up to ${RETRY_POLICY.attempts} times (${RETRY_POLICY.schedule}), then marked Failed`,
          "Events carry IDs and statuses, never document images, biometrics or customer details",
        ]}
      />
      {modals}
    </>
  );
}

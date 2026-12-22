import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FlaskConical, KeyRound, Package, ScrollText, Webhook } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { Section } from "../../workflows/components/builder/parts";
import { DeliveryBadge, HttpStatus, Method, UsageBars } from "../components/DevParts";
import { WEBHOOK_EVENTS } from "../data/devConfig";
import { usageSeries } from "../data/devDemo";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { keyStatus } from "../utils/dev";

const DAY = 24 * 60 * 60 * 1000;
const withinDay = (iso) => Date.now() - new Date(iso).getTime() < DAY;

function relative(iso) {
  if (!iso) return "Never";
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 60 / 24)} days ago`;
}

function Stat({ icon: Icon, label, value, detail, to, tone }) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong"
    >
      <span className="flex items-center justify-between text-sm text-muted">
        <span className="flex items-center gap-2">
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </span>
        <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </span>
      <span className="text-2xl font-semibold text-ink tabular-nums">{value}</span>
      <span
        className={
          tone === "danger" ? "text-xs text-danger" : tone === "warning" ? "text-xs text-warning" : "text-xs text-muted"
        }
      >
        {detail}
      </span>
    </Link>
  );
}

/*
  10.1 Developer dashboard (PR-218): keys, webhooks, API usage, recent requests, integration status, SDKs,
  documentation and sandbox tools, for the environment picked in the top bar.
*/
export default function OverviewPage() {
  const { environment } = useDevContext();
  const keys = useDevStore((state) => state.keys);
  const endpoints = useDevStore((state) => state.endpoints);
  const deliveries = useDevStore((state) => state.deliveries);
  const logs = useDevStore((state) => state.logs);
  const activity = useDevStore((state) => state.activity);

  const envKeys = keys.filter((key) => key.environment === environment);
  const usable = envKeys.filter((key) => ["Active", "Expiring soon"].includes(keyStatus(key)));
  const expiring = envKeys.filter((key) => keyStatus(key) === "Expiring soon");
  const envEndpoints = endpoints.filter((item) => item.environment === environment);
  const envDeliveries = deliveries.filter((item) => item.environment === environment);
  const failingEndpoints = envEndpoints.filter((item) =>
    envDeliveries.some(
      (delivery) =>
        delivery.endpoint === item.id && ["Failed", "Retrying"].includes(delivery.status) && withinDay(delivery.at),
    ),
  );
  const dayLogs = logs.filter((log) => log.environment === environment && withinDay(log.at));
  const errorRate = dayLogs.length ? (dayLogs.filter((log) => log.status >= 400).length / dayLogs.length) * 100 : 0;
  const lastCall = logs.find((log) => log.environment === environment);
  const series = useMemo(() => (environment === "production" ? usageSeries("key_5") : usageSeries()), [environment]);

  return (
    <div className="flex flex-col gap-5">
      {expiring.length > 0 && (
        <Alert
          tone="warning"
          title={`${expiring.length} ${expiring.length === 1 ? "key expires" : "keys expire"} soon`}
          action={
            <Link to="/developers/keys" className="text-sm font-semibold underline">
              Manage keys
            </Link>
          }
        >
          {expiring.map((key) => `${key.name} (${formatDateTime(key.expiresAt)})`).join(", ")}. Create a new key before
          then so calls keep working.
        </Alert>
      )}
      {failingEndpoints.length > 0 && (
        <Alert
          tone="danger"
          title="Webhook deliveries failing"
          action={
            <Link to="/developers/webhooks/deliveries" className="text-sm font-semibold underline">
              View deliveries
            </Link>
          }
        >
          {failingEndpoints.map((item) => item.name).join(", ")} returned errors in the last 24 hours. Octify keeps
          retrying.
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={KeyRound}
          label="API keys"
          value={usable.length}
          detail={expiring.length ? `${expiring.length} expiring soon` : "None expiring soon"}
          tone={expiring.length ? "warning" : null}
          to="/developers/keys"
        />
        <Stat
          icon={Webhook}
          label="Webhook endpoints"
          value={envEndpoints.filter((item) => item.status === "Active").length}
          detail={failingEndpoints.length ? `${failingEndpoints.length} failing` : "All delivering"}
          tone={failingEndpoints.length ? "danger" : null}
          to="/developers/webhooks"
        />
        <Stat
          icon={ScrollText}
          label="Requests, last 24 h"
          value={dayLogs.length.toLocaleString("en-US")}
          detail={`${errorRate.toFixed(1)}% returned an error`}
          tone={errorRate > 15 ? "warning" : null}
          to="/developers/logs"
        />
        <Stat
          icon={FlaskConical}
          label="Integration status"
          value={lastCall ? "Connected" : "No calls yet"}
          detail={`Last API call ${relative(lastCall?.at)}`}
          to="/developers/logs"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title="API usage" description={`Every key in ${environment}, last 14 days.`}>
            <UsageBars series={series} />
          </Section>

          <Section
            title="Recent requests"
            action={
              <Link to="/developers/logs" className="text-sm font-semibold text-brand-fg hover:underline">
                All requests
              </Link>
            }
          >
            <ul className="-my-2 divide-y divide-line">
              {logs
                .filter((log) => log.environment === environment)
                .slice(0, 6)
                .map((log) => (
                  <li key={log.id} className="flex items-center gap-3 py-2 text-sm">
                    <Method method={log.method} />
                    <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{log.path}</span>
                    <HttpStatus code={log.status} />
                    <span className="hidden w-20 text-right text-xs text-muted sm:block">{relative(log.at)}</span>
                  </li>
                ))}
            </ul>
          </Section>

          <Section
            title="Recent webhook deliveries"
            action={
              <Link
                to="/developers/webhooks/deliveries"
                className="text-sm font-semibold text-brand-fg hover:underline"
              >
                All deliveries
              </Link>
            }
          >
            {envDeliveries.length ? (
              <ul className="-my-2 divide-y divide-line">
                {envDeliveries.slice(0, 5).map((delivery) => (
                  <li key={delivery.id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1 truncate text-ink">
                      {WEBHOOK_EVENTS.find((event) => event.id === delivery.event)?.label}
                    </span>
                    <DeliveryBadge status={delivery.status} />
                    <span className="hidden w-20 text-right text-xs text-muted sm:block">{relative(delivery.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No deliveries yet.</p>
            )}
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          <Section title="Documentation">
            <ul className="-my-1 flex flex-col">
              {[
                {
                  to: "/developers/sdks#api",
                  icon: BookOpen,
                  label: "API reference",
                  text: "Endpoints, responses, errors, limits",
                },
                {
                  to: "/developers/sdks#versions",
                  icon: ScrollText,
                  label: "API versions",
                  text: "Current version and migration guides",
                },
                { to: "/developers/sdks#web", icon: Package, label: "SDKs", text: "Web, mobile and backend" },
                {
                  to: "/developers/sandbox",
                  icon: FlaskConical,
                  label: "Sandbox tools",
                  text: "Simulate outcomes with test data",
                },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-muted"
                  >
                    <item.icon className="size-4 text-muted" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{item.label}</span>
                      <span className="block text-xs text-muted">{item.text}</span>
                    </span>
                    <ArrowRight className="size-4 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Recent changes" description="Key and webhook changes are recorded.">
            <ul className="-my-2 divide-y divide-line">
              {activity.slice(0, 6).map((item) => (
                <li key={item.id} className="py-2.5">
                  <p className="text-sm text-ink">{item.text}</p>
                  <p className="text-xs text-muted">
                    {memberName(item.by) ?? "Your team"} · {formatDateTime(item.at)}
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}

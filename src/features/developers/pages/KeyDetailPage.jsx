import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, KeyRound, PencilLine, RefreshCw, ShieldOff } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { EmptyView } from "../../../components/ui/StatusViews";
import { memberName, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { Section } from "../../workflows/components/builder/parts";
import { EnvBadge, HttpStatus, KeyStatusBadge, Method, UsageBars } from "../components/DevParts";
import { KEY_PERMISSIONS } from "../data/devConfig";
import { usageSeries } from "../data/devDemo";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { keyStatus, maskedKey } from "../utils/dev";
import { useKeyDialogs } from "../components/KeyDialogs";

// Key usage and settings (PR-221): requests over time, recent calls, permissions, IP limits and history.
export default function KeyDetailPage() {
  const { keyId } = useParams();
  const navigate = useNavigate();
  const { canManage } = useDevContext();
  const key = useDevStore((state) => state.keys.find((item) => item.id === keyId));
  const logs = useDevStore((state) => state.logs);
  const activity = useDevStore((state) => state.activity);
  const { open, modals } = useKeyDialogs();
  const series = useMemo(() => usageSeries(keyId), [keyId]);

  if (!key)
    return (
      <EmptyView
        icon={KeyRound}
        title="Key not found"
        text="It may belong to another workspace, or the link is wrong."
        action={
          <Link to="/developers/keys" className="text-sm font-semibold text-brand-fg hover:underline">
            Back to API keys
          </Link>
        }
      />
    );

  const status = keyStatus(key);
  const usable = ["Active", "Expiring soon"].includes(status);
  const keyLogs = logs.filter((log) => log.key === key.id).slice(0, 8);
  const history = activity.filter((item) => item.text.includes(key.name));
  const endpoints = Object.entries(
    logs
      .filter((log) => log.key === key.id)
      .reduce((counts, log) => ({ ...counts, [log.template]: (counts[log.template] ?? 0) + 1 }), {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link to="/developers/keys" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          API keys
        </Link>
        <div className="mt-2 flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold text-ink">
              {key.name}
              <KeyStatusBadge status={status} />
              <EnvBadge environment={key.environment} />
            </h2>
            <p className="mt-1 font-mono text-sm text-muted">{maskedKey(key)}</p>
          </div>
          {canManage && usable && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => open({ type: "form", key })}>
                <PencilLine className="size-4" aria-hidden="true" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => open({ type: "rotate", key })}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Rotate
              </Button>
              <Button size="sm" variant="danger" onClick={() => open({ type: "revoke", key })}>
                <ShieldOff className="size-4" aria-hidden="true" />
                Revoke
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title="Usage" description="Requests made with this key, last 14 days.">
            <UsageBars series={series} />
            {endpoints.length > 0 && (
              <ul className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-sm">
                {endpoints.map(([path, count]) => (
                  <li key={path} className="flex items-center justify-between gap-3">
                    <span className="truncate font-mono text-[13px] text-ink-soft">{path}</span>
                    <span className="text-muted tabular-nums">{count} recent</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <Section
            title="Recent requests"
            action={
              <button
                type="button"
                onClick={() => navigate(`/developers/logs?key=${key.id}`)}
                className="text-sm font-semibold text-brand-fg hover:underline"
              >
                All requests
              </button>
            }
          >
            {keyLogs.length ? (
              <ul className="-my-2 divide-y divide-line">
                {keyLogs.map((log) => (
                  <li key={log.id} className="flex items-center gap-3 py-2 text-sm">
                    <Method method={log.method} />
                    <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{log.path}</span>
                    <HttpStatus code={log.status} />
                    <span className="hidden text-xs text-muted sm:block">{formatDateTime(log.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No recent requests with this key.</p>
            )}
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          <Section title="Settings">
            <dl className="-my-2 divide-y divide-line text-sm">
              {[
                ["Workspace", workspaceName(key.workspace)],
                ["Created", `${formatDateTime(key.createdAt)} by ${memberName(key.createdBy) ?? "your team"}`],
                ["Expires", key.expiresAt ? formatDateTime(key.expiresAt) : "Never"],
                ["Last used", key.lastUsedAt ? formatDateTime(key.lastUsedAt) : "Never"],
                ...(key.rotatedAt ? [["Last rotated", formatDateTime(key.rotatedAt)]] : []),
                ...(key.revokedAt
                  ? [["Revoked", `${formatDateTime(key.revokedAt)} by ${memberName(key.revokedBy) ?? "your team"}`]]
                  : []),
                ["Allowed IPs", key.ipRanges.length ? key.ipRanges.join(", ") : "Any address"],
              ].map(([label, value]) => (
                <div key={label} className="py-2">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title="Permissions">
            <ul className="flex flex-col gap-1.5 text-sm">
              {KEY_PERMISSIONS.map((item) => {
                const on = key.permissions.includes(item.id);
                return (
                  <li key={item.id} className={on ? "text-ink" : "text-muted line-through"}>
                    {item.label}
                  </li>
                );
              })}
            </ul>
          </Section>
          {history.length > 0 && (
            <Section title="History">
              <ul className="-my-2 divide-y divide-line">
                {history.map((item) => (
                  <li key={item.id} className="py-2">
                    <p className="text-sm text-ink">{item.text}</p>
                    <p className="text-xs text-muted">
                      {memberName(item.by) ?? "Your team"} · {formatDateTime(item.at)}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
      {modals}
    </div>
  );
}

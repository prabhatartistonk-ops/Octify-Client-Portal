import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CircleCheck, RefreshCw, TriangleAlert } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatDateTime } from "../../../lib/formatters";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { ConnectionChecks, HealthBadge } from "../components/StorageParts";
import { useConnectionTest } from "../hooks/useConnectionTest";
import { FAILURE_TYPES } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";

const duration = (start, end) => {
  const minutes = Math.max(1, Math.round((new Date(end ?? Date.now()) - new Date(start)) / 60000));
  return minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`;
};

/*
  11.3 Storage health (PR-273 to PR-276, PR-425): failures, what they affect and what Octify does about them.
*/
export default function HealthPage() {
  const { userId, canManage } = useStorageContext();
  const connection = useStorageStore((state) => state.connection);
  const incidents = useStorageStore((state) => state.incidents);
  const affected = useStorageStore((state) => state.affected);
  const resolveIncident = useStorageStore((state) => state.resolveIncident);
  const logTest = useStorageStore((state) => state.logTest);
  const test = useConnectionTest();
  const [attempt, setAttempt] = useState(0);
  const open = incidents.find((item) => !item.resolvedAt);
  const history = incidents.filter((item) => item.resolvedAt);

  // First check still fails (the role isn't fixed yet); the next one passes, as if it was fixed in AWS.
  const check = () => {
    const failAt = open && attempt === 0 ? "write" : null;
    test.run(failAt, (passed) => {
      setAttempt((value) => value + 1);
      logTest(userId, passed);
      if (passed && open) resolveIncident(userId);
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title="Status" action={<HealthBadge failing={Boolean(open)} />}>
            {open ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <TriangleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">{FAILURE_TYPES[open.type]}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">{open.message}</p>
                    <p className="mt-1 text-xs text-muted">
                      Since {formatDateTime(open.startedAt)} ({duration(open.startedAt)}) · {open.retries} retries ·
                      next retry {formatDateTime(open.nextRetryAt)}
                    </p>
                  </div>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {open.notified.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs text-ink-soft"
                    >
                      <Bell className="size-3" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Alert tone="info">
                  Nothing has been moved to Octify's storage. That only happens if you approve it.
                </Alert>
              </div>
            ) : (
              <p className="flex items-center gap-2 text-sm text-ink">
                <CircleCheck className="size-5 text-success" aria-hidden="true" />
                {connection.mode === "client"
                  ? `Writing to ${connection.bucket} normally.`
                  : "Octify-managed storage is working normally."}
              </p>
            )}
          </Section>

          {open && (
            <Section
              title={`Affected sessions (${affected.length})`}
              description="Paused until their files are stored. None can be approved without stored evidence."
            >
              <ul className="-my-2 divide-y divide-line">
                {affected.map((item) => (
                  <li key={item.session} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                    <Link
                      to={`/verifications/users/${item.session}`}
                      className="font-mono text-[13px] text-brand-fg hover:underline"
                    >
                      {item.session}
                    </Link>
                    <span className="min-w-0 flex-1 text-ink-soft">{item.step}</span>
                    <Badge tone="warning">{item.state}</Badge>
                    <span className="hidden text-xs text-muted sm:block">{formatDateTime(item.at)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted">
                Customers see "We're saving your details" instead of a finished message while their files wait.
              </p>
            </Section>
          )}

          <Section title="Past failures">
            {history.length ? (
              <ul className="-my-2 divide-y divide-line">
                {history.map((item) => (
                  <li key={item.id} className="py-2.5">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                      {FAILURE_TYPES[item.type]}
                      <Badge tone="success">Resolved</Badge>
                    </p>
                    <p className="text-sm text-ink-soft">{item.message}</p>
                    <p className="text-xs text-muted">
                      {formatDateTime(item.startedAt)} · lasted {duration(item.startedAt, item.resolvedAt)} ·{" "}
                      {item.retries} retries · {item.affected} {item.affected === 1 ? "session" : "sessions"} affected
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No past failures.</p>
            )}
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          {connection.mode === "client" && (
            <Section title="Check the connection" description="Run after fixing access in your cloud account.">
              <ConnectionChecks
                results={test.results}
                failText={test.results.write === "fail" ? "Access denied" : null}
              />
              <Button
                className="mt-4 w-full"
                variant="outline"
                onClick={check}
                loading={test.running}
                disabled={!canManage}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Check again
              </Button>
              {!canManage && <p className="mt-2 text-xs text-muted">Only Admins and Managers can run checks.</p>}
            </Section>
          )}
          <Section title="What Octify detects">
            <ul className="flex flex-wrap gap-1.5">
              {Object.values(FAILURE_TYPES).map((item) => (
                <li key={item} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-ink-soft">
                  {item}
                </li>
              ))}
            </ul>
          </Section>
          <FixedRules
            title="When storage fails"
            items={[
              "The failure is recorded and eligible uploads are retried",
              "Admins get a Dashboard alert, a notification and a storage.connection_failed webhook",
              "Affected sessions pause or are flagged, and their files stay protected",
              "A verification that needs stored evidence can't be approved until it's stored",
              "Files waiting to be stored are encrypted, access-limited and deleted once stored",
            ]}
          />
        </div>
      </div>
    </div>
  );
}

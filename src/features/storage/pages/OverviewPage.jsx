import { Link } from "react-router-dom";
import { ArrowRight, Cloud, Database, HardDrive, ServerCog, ShieldCheck } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { formatDateTime } from "../../../lib/formatters";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { HealthBadge, PendingChanges } from "../components/StorageParts";
import { ALWAYS_ON_OCTIFY, DATA_CATEGORIES, ENCRYPTION, PROVIDERS, RETENTION } from "../data/storageConfig";
import { useStorageStore } from "../stores/useStorageStore";

/*
  11.1 Storage overview (PR-265 to PR-267, PR-272): which storage is in use, its health, what's stored where,
  and what always stays on Octify.
*/
export default function OverviewPage() {
  const connection = useStorageStore((state) => state.connection);
  const incidents = useStorageStore((state) => state.incidents);
  const affected = useStorageStore((state) => state.affected);
  const retention = useStorageStore((state) => state.retention);
  const open = incidents.find((item) => !item.resolvedAt);
  const client = connection.mode === "client";
  const provider = PROVIDERS[connection.provider];

  return (
    <div className="flex flex-col gap-5">
      {open && (
        <Alert
          tone="danger"
          title="Storage is failing"
          action={
            <Link to="/storage/health" className="text-sm font-semibold underline">
              See what's affected
            </Link>
          }
        >
          Octify can't write to {connection.bucket}. {affected.length} sessions are paused and retries continue. Nothing
          has been moved to Octify's storage.
        </Alert>
      )}
      <PendingChanges />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section
            title="Storage in use"
            action={
              <Link to="/storage/connection" className="text-sm font-semibold text-brand-fg hover:underline">
                Manage connection
              </Link>
            }
          >
            <div className="flex flex-wrap items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-fg">
                {client ? (
                  <Cloud className="size-6" aria-hidden="true" />
                ) : (
                  <Database className="size-6" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-ink">
                  {client ? `Your storage · ${provider.label}` : "Octify-managed storage"}
                  <HealthBadge failing={Boolean(open)} />
                </p>
                {client ? (
                  <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    {[
                      [
                        provider.container,
                        <span key="b" className="font-mono text-[13px]">
                          {connection.bucket}
                        </span>,
                      ],
                      ["Region", connection.region],
                      [
                        "Folder",
                        <span key="p" className="font-mono text-[13px]">
                          {connection.path}
                        </span>,
                      ],
                      ["Encryption", ENCRYPTION[connection.encryption]],
                      [
                        "Sign-in",
                        connection.auth === "role" ? "Delegated role, short-lived credentials" : "Access key",
                      ],
                      ["Live since", formatDateTime(connection.activatedAt)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-muted">{label}</dt>
                        <dd className="text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-1 text-sm text-ink-soft">
                    Octify stores your files with its access policies, encryption, retention, regional rules and
                    backups.
                  </p>
                )}
              </div>
            </div>
          </Section>

          <Section title="Where each kind of data is kept">
            <ul className="-my-2 divide-y divide-line">
              {DATA_CATEGORIES.map((category) => {
                const inClient = client && connection.categories.includes(category.id);
                const months = retention[RETENTION.find((item) => item.id === category.id)?.id];
                return (
                  <li key={category.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                    <span className="min-w-0 flex-1 text-ink">{category.label}</span>
                    {months && <span className="text-xs text-muted">Kept {months} months</span>}
                    <Badge tone={inClient ? "brand" : "neutral"}>{inClient ? "Your storage" : "Octify-managed"}</Badge>
                  </li>
                );
              })}
            </ul>
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          <Section
            title="Always kept on Octify"
            description="Whichever storage you use, these stay with Octify so the platform works."
          >
            <ul className="flex flex-col gap-1.5 text-sm">
              {ALWAYS_ON_OCTIFY.map((item) => (
                <li key={item} className="flex items-center gap-2 text-ink-soft">
                  <ServerCog className="size-4 text-muted" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Storage options">
            <ul className="flex flex-col gap-2 text-sm">
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink">
                  <Database className="size-4 text-muted" aria-hidden="true" />
                  Octify-managed
                </span>
                <Badge tone="success">Available</Badge>
              </li>
              {Object.entries(PROVIDERS).map(([key, item]) => (
                <li key={key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-ink">
                    <HardDrive className="size-4 text-muted" aria-hidden="true" />
                    {item.label}
                  </span>
                  <Badge tone={item.available ? "success" : "neutral"}>
                    {item.available ? "Available" : "Planned"}
                  </Badge>
                </li>
              ))}
            </ul>
          </Section>
          <FixedRules
            title="Good to know"
            items={[
              "Storage changes need a second person to approve them",
              "Octify never moves your customers' data to its own storage without your approval",
              "Files waiting to be stored are encrypted, locked down and deleted once stored",
            ]}
          />
          <Link
            to="/storage/retention"
            className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4 text-sm transition-colors hover:border-line-strong"
          >
            <span className="flex items-center gap-2 font-medium text-ink">
              <ShieldCheck className="size-4 text-muted" aria-hidden="true" />
              Retention and data requests
            </span>
            <ArrowRight className="size-4 text-muted" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

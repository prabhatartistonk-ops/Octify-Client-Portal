import { useState } from "react";
import { ArrowRight, Check, ChevronRight, Plus, Truck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CheckGroup, FixedRules, Section } from "../../workflows/components/builder/parts";
import { PendingChanges } from "../components/StorageParts";
import { DATA_CATEGORIES, MIGRATION_STEPS, PROVIDERS, REGIONS } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";
import { MeterBar } from "../../../components/charts/MeterBar";

const TONES = {
  Completed: "success",
  "In progress": "brand",
  "Waiting for approval": "warning",
  Failed: "danger",
  Cancelled: "neutral",
};

/*
  11.4 Storage migration (PR-277): request a move, then follow it through validation, authorisation, copying,
  integrity checks and completion. Source files stay until validation and authorisation are done.
*/
export default function MigrationPage() {
  const { canManage } = useStorageContext();
  const migrations = useStorageStore((state) => state.migrations);
  const [requesting, setRequesting] = useState(false);
  const active = migrations.some((item) => ["Waiting for approval", "In progress"].includes(item.status));

  return (
    <div className="flex flex-col gap-5">
      <PendingChanges area="migration" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
              <Truck className="size-5 text-muted" aria-hidden="true" />
              Migrations
            </h2>
            {canManage && (
              <Button size="sm" onClick={() => setRequesting(true)} disabled={active}>
                <Plus className="size-4" aria-hidden="true" />
                Request migration
              </Button>
            )}
          </div>
          {active && canManage && <p className="-mt-2 text-xs text-muted">One migration runs at a time.</p>}
          {migrations.map((item) => (
            <Section
              key={item.id}
              title={
                <span className="flex flex-wrap items-center gap-2">
                  {item.from}
                  <ArrowRight className="size-4 text-muted" aria-hidden="true" />
                  {item.to}
                </span>
              }
              description={`Asked by ${memberName(item.requestedBy) ?? "your team"} · ${formatDateTime(item.requestedAt)}${item.approvedBy ? ` · approved by ${memberName(item.approvedBy)}` : ""}`}
              action={
                <Badge tone={TONES[item.status]} dot>
                  {item.status}
                </Badge>
              }
            >
              <ol className="flex flex-wrap items-center gap-y-2">
                {MIGRATION_STEPS.map((step, index) => {
                  const done = index < item.step;
                  const current = index === item.step && item.status === "In progress";
                  return (
                    <li key={step} className="flex items-center">
                      <span
                        className={cn(
                          "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs",
                          done
                            ? "bg-success-soft text-success"
                            : current
                              ? "bg-brand-soft font-semibold text-brand-fg"
                              : "bg-surface-muted text-muted",
                        )}
                      >
                        {done && <Check className="size-3" aria-hidden="true" />}
                        {step}
                      </span>
                      {index < MIGRATION_STEPS.length - 1 && (
                        <ChevronRight className="mx-0.5 size-3.5 text-line-strong" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ol>
              {item.files > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-muted">
                    <span>
                      {item.copied.toLocaleString("en-US")} of {item.files.toLocaleString("en-US")} files
                    </span>
                    <span>{Math.round((item.copied / item.files) * 100)}%</span>
                  </div>
                  <MeterBar className="mt-1.5" label="Files copied" value={item.copied} max={item.files} />
                </div>
              )}
              <p className="mt-3 text-sm text-ink-soft">
                {DATA_CATEGORIES.filter((category) => item.categories.includes(category.id))
                  .map((category) => category.label)
                  .join(", ")}
              </p>
              {item.note && <p className="mt-1 text-xs text-muted">{item.note}</p>}
              {item.status === "Waiting for approval" && (
                <p className="mt-1 text-xs text-muted">Nothing is copied until a second person approves.</p>
              )}
              {item.status === "In progress" && (
                <p className="mt-1 text-xs text-muted">
                  Source files stay until the integrity check passes and the move is confirmed.
                </p>
              )}
            </Section>
          ))}
          {!migrations.length && (
            <p className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
              No migrations yet.
            </p>
          )}
        </section>

        <FixedRules
          title="How a migration works"
          items={[
            "Octify checks the source and the destination first",
            "A second person with storage access approves it",
            "Progress is shown as files are copied; failures are retried and reported",
            "Every file is checked against the original before the move is confirmed",
            "Source files are deleted only after validation and approval are complete",
          ]}
        />
      </div>
      <AnimatePresence>{requesting && <RequestModal onClose={() => setRequesting(false)} />}</AnimatePresence>
    </div>
  );
}

function RequestModal({ onClose }) {
  const { userId } = useStorageContext();
  const connection = useStorageStore((state) => state.connection);
  const requestMigration = useStorageStore((state) => state.requestMigration);
  const from =
    connection.mode === "client"
      ? `${PROVIDERS[connection.provider].label} · ${connection.bucket}`
      : "Octify-managed storage";
  const [values, setValues] = useState({
    target: connection.mode === "client" ? "client" : "client",
    provider: "s3",
    bucket: "",
    region: REGIONS[0],
    categories: connection.categories,
  });
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setError("");
  };
  const submit = () => {
    if (values.target === "client" && !/^[a-z0-9][a-z0-9.-]{2,62}$/.test(values.bucket))
      return setError("Use 3 to 63 lowercase letters, digits, dots or hyphens.");
    if (values.target === "client" && values.bucket === connection.bucket)
      return setError("Choose a different bucket from the current one.");
    if (!values.categories.length) return setError("Choose at least one kind of data.");
    requestMigration(
      {
        from,
        to:
          values.target === "managed"
            ? "Octify-managed storage"
            : `${PROVIDERS[values.provider].label} · ${values.bucket}`,
        categories: values.categories,
        files: 61840,
      },
      userId,
    );
    onClose();
  };
  return (
    <Modal
      title="Request a migration"
      description={`From ${from}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={values.target === "managed" && !consent}>
            Ask for approval
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Select
          label="Move to"
          options={[
            { value: "client", label: "Another bucket in your account" },
            { value: "managed", label: "Octify-managed storage", disabled: connection.mode === "managed" },
          ]}
          value={values.target}
          onChange={(target) => set({ target })}
        />
        {values.target === "client" && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Select
              label="Provider"
              options={Object.entries(PROVIDERS).map(([value, item]) => ({
                value,
                label: item.label,
                disabled: !item.available,
              }))}
              value={values.provider}
              onChange={(provider) => set({ provider })}
            />
            <Input
              label="Bucket"
              value={values.bucket}
              onChange={(event) => set({ bucket: event.target.value.trim() })}
              error={error.startsWith("Use") || error.startsWith("Choose a different") ? error : undefined}
              className="font-mono"
            />
            <Select
              label="Region"
              options={REGIONS.map((value) => ({ value, label: value }))}
              value={values.region}
              onChange={(region) => set({ region })}
            />
          </div>
        )}
        <CheckGroup
          label="What to move"
          options={DATA_CATEGORIES.map((item) => item.label)}
          values={DATA_CATEGORIES.filter((item) => values.categories.includes(item.id)).map((item) => item.label)}
          onChange={(labels) =>
            set({ categories: DATA_CATEGORIES.filter((item) => labels.includes(item.label)).map((item) => item.id) })
          }
        />
        {error === "Choose at least one kind of data." && <p className="-mt-3 text-sm text-danger">{error}</p>}
        {values.target === "managed" && (
          <label className="flex items-start gap-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 size-4 accent-brand"
            />
            I authorise moving these customer files to Octify-managed storage, following privacy, regional and retention
            rules.
          </label>
        )}
        <p className="text-xs text-muted">
          The destination is checked the same way as a new connection before anything is copied.
        </p>
      </div>
    </Modal>
  );
}

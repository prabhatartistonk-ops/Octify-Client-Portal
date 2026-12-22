import { useState } from "react";
import { Cloud, Database, Lock } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CheckGroup, FixedRules, Section } from "../../workflows/components/builder/parts";
import { ConnectionChecks, PendingChanges } from "../components/StorageParts";
import { useConnectionTest } from "../hooks/useConnectionTest";
import { AUTH_METHODS, DATA_CATEGORIES, ENCRYPTION, PROVIDERS, REGIONS } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";

const labelsOf = (ids) => DATA_CATEGORIES.filter((item) => ids.includes(item.id)).map((item) => item.label);
const idsOf = (labels) => DATA_CATEGORIES.filter((item) => labels.includes(item.label)).map((item) => item.id);

/*
  11.2 Storage connection (PR-268 to PR-271, PR-276): provider, bucket, region, endpoint, sign-in, folder,
  encryption and data types. All six checks must pass before saving; saving asks for confirmation and then
  waits for a second approver.
*/
export default function ConnectionPage() {
  const { userId, canManage } = useStorageContext();
  const connection = useStorageStore((state) => state.connection);
  const pending = useStorageStore((state) =>
    state.pending.some((item) => item.status === "Waiting" && item.area === "connection"),
  );
  const requestChange = useStorageStore((state) => state.requestChange);
  const [values, setValues] = useState({ ...connection, secret: "", accessKey: "" });
  const [errors, setErrors] = useState({});
  const [tested, setTested] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);
  const test = useConnectionTest();
  const provider = PROVIDERS[values.provider];
  const readOnly = !canManage || pending;
  const dirty =
    JSON.stringify({ ...values, secret: "", accessKey: "" }) !==
      JSON.stringify({ ...connection, secret: "", accessKey: "" }) || values.secret;

  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
    setTested(false);
    test.reset();
    setSent(false);
  };

  const validate = () => {
    const next = {};
    if (values.mode === "client") {
      if (!/^[a-z0-9][a-z0-9.-]{2,62}$/.test(values.bucket))
        next.bucket = `Use 3 to 63 lowercase letters, digits, dots or hyphens.`;
      if (provider.endpoint && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(values.endpoint))
        next.endpoint = "Enter the https address of your storage service.";
      if (values.auth === "role" && !/^arn:aws:iam::/.test(values.roleArn))
        next.roleArn = "Enter the role's ARN, starting with arn:aws:iam::";
      if (values.auth === "keys" && (!values.accessKey.trim() || !values.secret))
        next.secret = "Enter the access key and secret.";
      if (values.encryption === "kms" && !values.kmsKey.trim()) next.kmsKey = "Enter your key's ID or ARN.";
      if (!values.path.trim()) next.path = "Enter the folder Octify writes to.";
      if (!values.categories.length) next.categories = "Choose at least one kind of data.";
    }
    setErrors(next);
    return !Object.keys(next).length;
  };

  const runTest = () => {
    if (!validate()) return;
    test.run(null, (passed) => setTested(passed));
  };

  const submit = () => {
    const summary =
      values.mode === "managed"
        ? "Switch to Octify-managed storage"
        : `Use ${provider.label} · ${values.bucket} (${values.region.split(" ")[0]}) for ${values.categories.length} kinds of data`;
    // The secret goes to the server only; nothing of it is kept in the browser.
    const { secret: _secret, accessKey, ...rest } = values;
    requestChange(
      {
        area: "connection",
        summary,
        patch: { connection: { ...rest, accessKeyLast4: values.auth === "keys" ? accessKey.slice(-4) : null } },
      },
      userId,
    );
    setConfirming(false);
    setConsent(false);
    setSent(true);
    setValues((current) => ({ ...current, secret: "", accessKey: "" }));
  };

  return (
    <div className="flex flex-col gap-5">
      <PendingChanges area="connection" />
      {sent && (
        <Alert tone="success" title="Sent for approval">
          Another person with storage access needs to approve it. Until then the current connection keeps working.
        </Alert>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-5">
          <Section title="Where files are stored">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: "managed",
                  icon: Database,
                  title: "Octify-managed",
                  text: "Octify stores files with its policies, encryption, retention and backups.",
                },
                {
                  value: "client",
                  icon: Cloud,
                  title: "Your own storage",
                  text: "Files go to a bucket or container in your cloud account.",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors has-disabled:cursor-not-allowed",
                    values.mode === option.value
                      ? "border-brand bg-brand-soft/40"
                      : "border-line hover:bg-surface-muted/60",
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    checked={values.mode === option.value}
                    onChange={() => set({ mode: option.value })}
                    className="mt-1 size-4 accent-brand"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <option.icon className="size-4 text-muted" aria-hidden="true" />
                      {option.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted">{option.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </Section>

          {values.mode === "client" && (
            <>
              <Section title="Connection">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label="Provider"
                    options={Object.entries(PROVIDERS).map(([value, item]) => ({
                      value,
                      label: item.label,
                      disabled: !item.available,
                      description: item.available ? undefined : "Planned for a later release",
                    }))}
                    value={values.provider}
                    onChange={(value) => set({ provider: value })}
                  />
                  <Input
                    label={provider.container}
                    value={values.bucket}
                    onChange={(event) => set({ bucket: event.target.value.trim() })}
                    error={errors.bucket}
                    className="font-mono"
                    required
                  />
                  <Select
                    label="Region"
                    options={REGIONS.map((value) => ({ value, label: value }))}
                    value={values.region}
                    onChange={(region) => set({ region })}
                  />
                  {provider.endpoint && (
                    <Input
                      label="Endpoint"
                      placeholder="https://storage.example.com"
                      value={values.endpoint}
                      onChange={(event) => set({ endpoint: event.target.value })}
                      error={errors.endpoint}
                      required
                    />
                  )}
                  <Input
                    label="Folder"
                    value={values.path}
                    onChange={(event) => set({ path: event.target.value })}
                    error={errors.path}
                    hint="{workspace} and {session} are filled in for each file."
                    className="font-mono"
                  />
                </div>
              </Section>

              <Section title="Sign-in" description="Credentials are stored encrypted and never appear in logs.">
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(AUTH_METHODS).map(([value, item]) => (
                      <label
                        key={value}
                        className={cn(
                          "flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-colors has-disabled:cursor-not-allowed",
                          values.auth === value
                            ? "border-brand bg-brand-soft/40"
                            : "border-line hover:bg-surface-muted/60",
                        )}
                      >
                        <input
                          type="radio"
                          name="auth"
                          checked={values.auth === value}
                          onChange={() => set({ auth: value })}
                          className="mt-0.5 size-4 accent-brand"
                        />
                        <span>
                          <span className="block text-sm font-medium text-ink">{item.label}</span>
                          <span className="block text-xs text-muted">{item.text}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {values.auth === "role" ? (
                    <Input
                      label="Role ARN"
                      value={values.roleArn}
                      onChange={(event) => set({ roleArn: event.target.value })}
                      error={errors.roleArn}
                      className="font-mono"
                    />
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Access key ID"
                        value={values.accessKey}
                        placeholder={connection.accessKeyLast4 ? `Saved ••••${connection.accessKeyLast4}` : ""}
                        onChange={(event) => set({ accessKey: event.target.value })}
                        className="font-mono"
                        autoComplete="off"
                      />
                      <Input
                        label="Secret access key"
                        type="password"
                        value={values.secret}
                        onChange={(event) => set({ secret: event.target.value })}
                        error={errors.secret}
                        hint="Write-only. It can't be shown again."
                        autoComplete="new-password"
                      />
                    </div>
                  )}
                </div>
              </Section>

              <Section title="Encryption and data">
                <div className="flex flex-col gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Select
                      label="Encryption"
                      options={Object.entries(ENCRYPTION).map(([value, label]) => ({ value, label }))}
                      value={values.encryption}
                      onChange={(encryption) => set({ encryption })}
                    />
                    {values.encryption === "kms" && (
                      <Input
                        label="Key ID or ARN"
                        value={values.kmsKey}
                        onChange={(event) => set({ kmsKey: event.target.value })}
                        error={errors.kmsKey}
                        className="font-mono"
                      />
                    )}
                  </div>
                  <div>
                    <CheckGroup
                      label="Data sent to your storage"
                      options={DATA_CATEGORIES.map((item) => item.label)}
                      values={labelsOf(values.categories)}
                      onChange={(labels) => set({ categories: idsOf(labels) })}
                    />
                    <p className={errors.categories ? "mt-1.5 text-sm text-danger" : "mt-1.5 text-xs text-muted"}>
                      {errors.categories ?? "Unchecked kinds stay in Octify-managed storage."}
                    </p>
                  </div>
                </div>
              </Section>
            </>
          )}
        </fieldset>

        <div className="flex flex-col gap-5">
          <Section
            title="Check before saving"
            description={
              values.mode === "client"
                ? "Uses harmless test files, then deletes them."
                : "Nothing to check for Octify-managed storage."
            }
          >
            {values.mode === "client" && <ConnectionChecks results={test.results} />}
            {values.mode === "client" && (
              <p className="mt-3 text-xs text-muted">Last checked {formatDateTime(connection.lastTestAt)}</p>
            )}
            <div className="mt-4 flex flex-col gap-2">
              {values.mode === "client" && (
                <Button variant="outline" onClick={runTest} loading={test.running} disabled={readOnly}>
                  Run checks
                </Button>
              )}
              <Button
                onClick={() => setConfirming(true)}
                disabled={readOnly || !dirty || (values.mode === "client" && !tested)}
              >
                Save and ask for approval
              </Button>
              {!canManage && (
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <Lock className="size-3.5" aria-hidden="true" />
                  Only Admins and Managers can change storage.
                </p>
              )}
              {canManage && pending && <p className="text-xs text-muted">A change is already waiting for approval.</p>}
              {canManage && !pending && values.mode === "client" && dirty && !tested && (
                <p className="text-xs text-muted">Run the checks first. All six must pass.</p>
              )}
            </div>
          </Section>
          <FixedRules
            title="Good to know"
            items={[
              "Delegated, short-lived access is safer than long-lived keys",
              "Octify needs delete access so retention and deletion requests work",
              "Your backups and recovery stay your responsibility unless agreed otherwise",
            ]}
          />
        </div>
      </div>

      <AnimatePresence>
        {confirming && (
          <Modal
            title="Change where files are stored?"
            onClose={() => setConfirming(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button onClick={submit} disabled={values.mode === "managed" && !consent}>
                  Ask for approval
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4 text-sm text-ink-soft">
              <p>
                New files go to the new storage once a second person approves. Files already stored stay where they are;
                move them with a migration.
              </p>
              {values.mode === "managed" && (
                <label className="flex items-start gap-2.5 text-ink">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-0.5 size-4 accent-brand"
                  />
                  I authorise Octify to store new customer files in Octify-managed storage, following privacy, regional
                  and retention rules.
                </label>
              )}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Link2, Plus } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { DEMO_USER, workspaceName } from "../../../lib/demoData";
import { useStartableWorkflows, workflowName } from "../../workflows/stores/useWorkflowsStore";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { SERVICES, VALIDITY_OPTIONS } from "../data/verificationsConfig";
import { verificationsMockService } from "../data/verificationsMockService";
import { useRecords } from "../hooks/useRecords";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { newRecord } from "../utils/records";
import { CopyLink } from "./CopyLink";
import { QrCode } from "./QrCode";
import { SessionStatusBadge } from "./StatusBadges";
import { useWalletStore } from "../../billing/stores/useWalletStore";

const OPEN_STATUSES = ["pending", "inProgress", "resubmission"];

function Created({ record }) {
  const facts = [
    ["Session ID", record.id],
    ["Company ID", record.companyId],
    ["Workspace", `${workspaceName(record.workspace)} (${record.workspace})`],
    ["Workflow", `${workflowName(record.workflow)} · v${record.workflowVersion}`],
    ["Customer reference", record.ref ?? "Not provided"],
    ["Environment", record.environment === "sandbox" ? "Sandbox" : "Production"],
    ["Created", formatDateTime(record.createdAt)],
    ["Expires", formatDateTime(record.expiresAt)],
    ["Progress", `${record.progress.done} of ${record.progress.total} steps`],
    ["Status", <SessionStatusBadge key="status" status={record.status} />],
  ];
  return (
    <div className="flex flex-col gap-5">
      <Alert tone="success" title="Session created">
        Send the link to this customer only. It works until the session expires.
      </Alert>
      <CopyLink url={record.url} />
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-surface-muted/50 p-4">
        <QrCode value={record.url} size={120} />
        <p className="max-w-xs text-sm text-ink-soft">
          On a computer with the customer? They can scan this with their phone to carry on there.
        </p>
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 text-sm break-all text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/*
  5.2 Create verification session (PR-061, PR-064, PR-059, PR-306, PR-307) and 5.7 Re-verify (PR-203).
  previous: the session being re-verified, if any.
*/
export function NewSessionModal({ previous, onClose }) {
  const environment = useWorkspaceStore((state) => state.environment);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const addSession = useVerificationsStore((state) => state.addSession);
  const records = useRecords();
  const create = useAsyncAction(verificationsMockService.createSession);

  const workflows = useStartableWorkflows("kyc");
  const firstPublished = workflows.find((item) => item.workspaceId === topbarWorkspace && item.status === "Published");
  const [values, setValues] = useState({
    workflow: previous?.workflow ?? firstPublished?.id ?? "",
    ref: previous?.ref ?? "",
    hours: "24",
  });
  const [errors, setErrors] = useState({});
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [lowBalance, setLowBalance] = useState(false);
  const [created, setCreated] = useState(null);
  const spendableBalance = useWalletStore((state) => state.available - state.reserved);

  const workflow = workflows.find((item) => item.id === values.workflow);
  const sandbox = environment === "sandbox";
  const price = workflow ? workflow.steps.reduce((sum, step) => sum + (SERVICES[step]?.price ?? 0), 0) : 0;
  const spendable = lowBalance ? 50 : spendableBalance;
  const insufficient = !sandbox && workflow && spendable < price;
  const duplicate =
    values.ref.trim() &&
    records.find(
      (record) =>
        record.ref === values.ref.trim() &&
        record.workflow === values.workflow &&
        OPEN_STATUSES.includes(record.status) &&
        record.id !== previous?.id,
    );
  const priceLabel = sandbox ? "Free" : formatMoney(price);

  function update(changes) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors({});
    setAllowDuplicate(false);
  }

  async function submit() {
    const found = {};
    if (!values.workflow) found.workflow = "Choose a published workflow.";
    if (values.ref && !/^[\w.-]{3,40}$/.test(values.ref.trim()))
      found.ref = "Use 3–40 letters, numbers, dots, dashes or underscores.";
    setErrors(found);
    if (Object.keys(found).length) {
      document.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    if ((duplicate && !allowDuplicate) || insufficient) return;
    const result = await create.run({ workflow: values.workflow });
    if (!result.ok) return;
    const record = newRecord({
      result: result.data,
      workflow,
      workspace: workflow.workspaceId,
      ref: values.ref.trim(),
      country: previous?.country,
      documentType: previous?.documentType,
      hours: values.hours,
      environment,
      createdBy: DEMO_USER.id,
      previousSessionId: previous?.id,
    });
    addSession(record);
    setCreated(record);
  }

  const title = (
    <span className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-ink">
        <Plus className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-lg font-semibold">{previous ? "Re-verify customer" : "New verification"}</span>
        <span className="mt-0.5 block text-sm font-normal text-muted">
          {previous
            ? `New session for ${previous.ref ?? previous.id}. The earlier one stays unchanged.`
            : "Run a workflow for one customer"}
        </span>
      </span>
      <span
        className={cn(
          "ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
          sandbox ? "bg-sandbox-soft text-sandbox" : "bg-success-soft text-success",
        )}
      >
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
        {sandbox ? "Sandbox" : "Production"}
      </span>
    </span>
  );

  return (
    <Modal
      title={title}
      size="xl"
      onClose={() => !create.loading && onClose()}
      footer={
        created ? (
          <>
            <Button
              variant="outline"
              onClick={() => {
                setCreated(null);
                setValues((current) => ({ ...current, ref: "" }));
              }}
            >
              Create another
            </Button>
            <Link to={`/verifications/users/${created.id}`} className={buttonClasses()}>
              Open session
            </Link>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="leading-tight">
              <p className="font-semibold">{workflow ? priceLabel : "—"}</p>
              <p className="text-sm text-muted">
                {sandbox ? "Sandbox · test data, never billed" : "Reserved from your prepaid wallet"}
              </p>
            </div>
            <Button
              loading={create.loading}
              onClick={submit}
              disabled={Boolean(insufficient) || Boolean(duplicate && !allowDuplicate)}
            >
              {previous ? "Start re-verification" : "Create verification"}
            </Button>
          </div>
        )
      }
    >
      {created ? (
        <Created record={created} />
      ) : (
        <div className="flex flex-col gap-5">
          {previous && (
            <Alert tone="info">
              Links back to <span className="font-mono">{previous.id}</span>. Nothing in the earlier record is
              overwritten.
            </Alert>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Workflow"
              name="workflow"
              placeholder="Choose a workflow"
              searchable
              options={workflows
                .filter((item) => item.status !== "Archived")
                .sort((a, b) => Number(b.status === "Published") - Number(a.status === "Published"))
                .map((item) => ({
                  value: item.id,
                  label: `${item.name} · v${item.version}`,
                  triggerLabel: item.name,
                  description:
                    item.status === "Published"
                      ? `${workspaceName(item.workspaceId)} · ${item.steps.length} steps`
                      : `${item.status}, can't start new sessions`,
                  disabled: item.status !== "Published",
                }))}
              value={values.workflow}
              onChange={(workflow) => update({ workflow })}
              error={errors.workflow}
              hint={
                workflow ? `${workspaceName(workflow.workspaceId)} workspace · version ${workflow.version}` : undefined
              }
              required
            />
            <Input
              label="Customer reference ID"
              name="ref"
              placeholder="Your internal reference or user ID"
              value={values.ref}
              onChange={(event) => update({ ref: event.target.value })}
              error={errors.ref}
              hint="Optional. Lets you match the result to your customer."
              className="font-mono"
            />
            <Select
              label="Link valid for"
              name="hours"
              options={VALIDITY_OPTIONS}
              value={values.hours}
              onChange={(hours) => update({ hours })}
              hint="After this the session expires and accepts nothing new."
            />
          </div>

          {duplicate && (
            <Alert tone="warning" title="This customer already has an open session">
              <span>
                <Link
                  to={`/verifications/users/${duplicate.id}`}
                  className="font-mono font-medium text-brand-fg hover:underline"
                >
                  {duplicate.id}
                </Link>{" "}
                uses the same reference and workflow. Send that link again, or create a separate session on purpose.
              </span>
              <Checkbox
                className="mt-3"
                name="allowDuplicate"
                checked={allowDuplicate}
                onChange={(event) => setAllowDuplicate(event.target.checked)}
                label="Create a separate session anyway"
              />
            </Alert>
          )}

          <section className="overflow-hidden rounded-xl border border-line">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-muted/40 px-4 py-3">
              <h3 className="text-sm font-semibold">What this verification costs</h3>
              <span className="text-sm text-muted">{sandbox ? "Sandbox" : "Production"}</span>
            </div>
            {workflow ? (
              <ul className="divide-y divide-line text-sm">
                {workflow.steps.map((step) => (
                  <li key={step} className="flex justify-between gap-3 px-4 py-2.5">
                    <span className="text-ink">{SERVICES[step].label}</span>
                    {!sandbox && (
                      <span className="text-ink-soft tabular-nums">{formatMoney(SERVICES[step].price)}</span>
                    )}
                  </li>
                ))}
                <li className="px-4 py-3">
                  <span className="flex justify-between gap-3 font-semibold">
                    <span>Total per verification</span>
                    <span className="tabular-nums">{priceLabel}</span>
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {sandbox
                      ? "Sandbox verifications use test data and are never billed."
                      : `Reserved from the wallet when the session is created. Available to spend: ${formatMoney(spendable)}.`}
                  </span>
                </li>
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm text-muted">Choose a workflow to see the cost.</p>
            )}
          </section>

          {insufficient && (
            <Alert tone="danger" title="Not enough balance">
              New chargeable sessions are blocked until you top up.{" "}
              <Link to="/billing" className="font-semibold text-brand-fg hover:underline">
                Add funds
              </Link>
            </Alert>
          )}
          {import.meta.env.DEV && !sandbox && (
            <Checkbox
              name="simulateLow"
              checked={lowBalance}
              onChange={(event) => setLowBalance(event.target.checked)}
              label={<span className="text-xs">Demo only: simulate a low balance</span>}
            />
          )}
          {create.error && <Alert tone="danger">The session couldn't be created. Please try again.</Alert>}

          <p className="flex gap-3 rounded-xl bg-surface-muted/60 px-4 py-3 text-sm text-ink-soft">
            <Link2 className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />A unique link is made for every
            session. Send it to one customer only. For one link many customers can use, create a reusable link instead.
          </p>
          <p className="flex items-center gap-2 text-xs text-muted">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Pressing create twice never makes two sessions.
          </p>
        </div>
      )}
    </Modal>
  );
}

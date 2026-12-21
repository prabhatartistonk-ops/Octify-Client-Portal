import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Copy, Check } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardBody, CardFooter, CardHeader } from "../../../components/ui/Card";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { PageHeader } from "../../../components/ui/PageHeader";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import {
  DEMO_USER,
  DEMO_WALLET,
  DEMO_WORKFLOWS,
  DEMO_WORKSPACES,
  workflowName,
  workspaceName,
} from "../../../lib/demoData";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { QrCode } from "../components/QrCode";
import { SessionStatusBadge } from "../components/StatusBadges";
import { SERVICES, VALIDITY_OPTIONS } from "../data/verificationsConfig";
import { verificationsMockService } from "../data/verificationsMockService";
import { useRecords } from "../hooks/useRecords";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { getVerificationAccess } from "../utils/access";
import { newRecord } from "../utils/records";

const OPEN_STATUSES = ["pending", "inProgress", "resubmission"];

function CopyLink({ url }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-muted/50 p-1.5 pl-3.5">
      <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-soft">{url}</span>
      <Button size="sm" variant="outline" onClick={copy}>
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  );
}

function Created({ record, onAnother }) {
  const facts = [
    ["Session ID", record.id],
    ["Company ID", record.companyId],
    ["Workspace", `${workspaceName(record.workspace)} (${record.workspace})`],
    ["Workflow", `${workflowName(record.workflow)} (${record.workflow})`],
    ["Workflow version", `v${record.workflowVersion}`],
    ["Customer reference", record.ref ?? "Not provided"],
    ["Created", formatDateTime(record.createdAt)],
    ["Expires", formatDateTime(record.expiresAt)],
    ["Progress", `${record.progress.done} of ${record.progress.total} steps`],
    ["Environment", record.environment === "sandbox" ? "Sandbox" : "Production"],
  ];
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
            Session created
          </span>
        }
        description="Send the link to your customer. It works until the session expires."
        action={<SessionStatusBadge status={record.status} />}
      />
      <CardBody className="flex flex-col gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <CopyLink url={record.url} />
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-0.5 text-sm break-all text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-2 text-center">
          <QrCode value={record.url} />
          <p className="max-w-40 text-xs text-muted">Customer can scan this to continue on a phone.</p>
        </div>
      </CardBody>
      <CardFooter>
        <Button variant="outline" onClick={onAnother}>
          Create another
        </Button>
        <Link to={`/verifications/${record.id}`} className={buttonClasses()}>
          Open session
        </Link>
      </CardFooter>
    </Card>
  );
}

// 5.2 Create verification session (PR-061, PR-064, PR-059, PR-306, PR-307) and 5.7 Re-verify (PR-203).
export default function NewSessionPage() {
  const [params] = useSearchParams();
  const role = useAuthStore((state) => state.user?.role);
  const environment = useWorkspaceStore((state) => state.environment);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const addSession = useVerificationsStore((state) => state.addSession);
  const records = useRecords();
  const access = getVerificationAccess(role);
  const previous = records.find((record) => record.id === params.get("reverify"));

  const initial = {
    workspace: previous?.workspace ?? topbarWorkspace,
    workflow: previous?.workflow ?? "",
    ref: previous?.ref ?? "",
    customerName: previous?.customerName ?? "",
    hours: "24",
  };
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [lowBalance, setLowBalance] = useState(false);
  const [created, setCreated] = useState(null);
  const create = useAsyncAction(verificationsMockService.createSession);

  const workflows = DEMO_WORKFLOWS.filter((workflow) => workflow.workspaceId === values.workspace);
  const workflow = DEMO_WORKFLOWS.find((item) => item.id === values.workflow);
  const price = workflow ? workflow.steps.reduce((sum, step) => sum + SERVICES[step].price, 0) : 0;
  const chargeable = environment === "production";
  const spendable = lowBalance ? 50 : DEMO_WALLET.available - DEMO_WALLET.reserved;
  const insufficient = chargeable && workflow && spendable < price;
  const duplicate =
    values.ref.trim() &&
    records.find(
      (record) =>
        record.ref === values.ref.trim() &&
        record.workflow === values.workflow &&
        OPEN_STATUSES.includes(record.status) &&
        record.id !== previous?.id,
    );

  function update(changes) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors({});
    setAllowDuplicate(false);
  }

  async function submit(event) {
    event.preventDefault();
    const found = {};
    if (!values.workflow) found.workflow = "Choose a published workflow.";
    if (values.ref && !/^[\w.-]{3,40}$/.test(values.ref.trim()))
      found.ref = "Use 3–40 letters, numbers, dots, dashes or underscores.";
    setErrors(found);
    if (Object.keys(found).length) {
      document.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    if (duplicate && !allowDuplicate) return;
    if (insufficient) return;
    const result = await create.run({ workflow: values.workflow });
    if (!result.ok) return;
    const record = newRecord({
      result: result.data,
      workflow,
      workspace: values.workspace,
      ref: values.ref.trim(),
      customerName: values.customerName.trim(),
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

  if (!access.canCreate) {
    return (
      <>
        <PageHeader title="New verification session" />
        <Alert tone="info" title="View only">
          Your role can't create sessions. Ask an Admin, Manager or Developer.
        </Alert>
      </>
    );
  }

  return (
    <div className="max-w-6xl">
      <Link
        to="/verifications"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Verifications
      </Link>
      <PageHeader
        title={previous ? "Re-verify customer" : "New verification session"}
        description={
          previous
            ? `Starts a new session for ${previous.ref ?? previous.id}. The earlier session and its results stay unchanged.`
            : "Create a session from the portal. Sessions can also come from the API, SDKs or a reusable link."
        }
      />

      {created ? (
        <Created
          record={created}
          onAnother={() => {
            setCreated(null);
            setValues({ ...initial, workflow: "", ref: "", customerName: "" });
          }}
        />
      ) : (
        <form noValidate onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
            {previous && (
              <Alert tone="info" title="Re-verification">
                The new session gets its own ID and links back to{" "}
                <Link
                  to={`/verifications/${previous.id}`}
                  className="font-mono font-medium text-brand-fg hover:underline"
                >
                  {previous.id}
                </Link>
                . Nothing in the earlier record is overwritten.
              </Alert>
            )}
            <Card>
              <CardHeader title="Session details" />
              <CardBody className="grid gap-5 sm:grid-cols-2">
                <Select
                  label="Workspace"
                  name="workspace"
                  options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
                  value={values.workspace}
                  onChange={(workspace) => update({ workspace, workflow: "" })}
                  required
                />
                <Select
                  label="Workflow"
                  name="workflow"
                  placeholder="Choose a workflow"
                  options={workflows.map((item) => ({
                    value: item.id,
                    label: `${item.name} · v${item.version}`,
                    description:
                      item.status === "Published"
                        ? `${item.steps.length} steps`
                        : `${item.status}, can't start new sessions`,
                    disabled: item.status !== "Published",
                  }))}
                  value={values.workflow}
                  onChange={(value) => update({ workflow: value })}
                  error={errors.workflow}
                  hint="Inactive and archived workflows can't be used."
                  required
                />
                <Input
                  label="Customer reference ID"
                  name="ref"
                  placeholder="e.g. CUST-10490"
                  value={values.ref}
                  onChange={(event) => update({ ref: event.target.value })}
                  error={errors.ref}
                  hint="Your own ID for this customer (optional)"
                  className="font-mono"
                />
                <Input
                  label="Customer name"
                  name="customerName"
                  value={values.customerName}
                  onChange={(event) => update({ customerName: event.target.value })}
                  hint="Optional. Shown only to roles allowed to see it."
                />
                <Select
                  label="Link valid for"
                  name="hours"
                  options={VALIDITY_OPTIONS}
                  value={values.hours}
                  onChange={(hours) => update({ hours })}
                  hint="After this the session expires and accepts nothing new."
                />
              </CardBody>
            </Card>

            {duplicate && (
              <Alert tone="warning" title="This customer already has an open session">
                <span>
                  <Link
                    to={`/verifications/${duplicate.id}`}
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
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardHeader
                title="Cost"
                description={chargeable ? "Prepaid from your wallet." : "Sandbox sessions are free."}
              />
              <CardBody className="flex flex-col gap-3">
                {workflow ? (
                  <ul className="flex flex-col gap-2 text-sm">
                    {workflow.steps.map((step) => (
                      <li key={step} className="flex justify-between gap-3">
                        <span className="text-ink-soft">{SERVICES[step].label}</span>
                        <span className="text-ink tabular-nums">
                          {chargeable ? formatMoney(SERVICES[step].price) : "Free"}
                        </span>
                      </li>
                    ))}
                    <li className="mt-1 flex justify-between gap-3 border-t border-line pt-3 font-semibold">
                      <span>Reserved now</span>
                      <span className="tabular-nums">{chargeable ? formatMoney(price) : formatMoney(0)}</span>
                    </li>
                  </ul>
                ) : (
                  <p className="text-sm text-muted">Choose a workflow to see the cost.</p>
                )}
                {chargeable && (
                  <p className="text-xs text-muted">
                    Available to spend: <span className="text-ink-soft">{formatMoney(spendable)}</span>. The amount is
                    reserved when the session is created.
                  </p>
                )}
                {insufficient && (
                  <Alert tone="danger" title="Not enough balance">
                    Top up your wallet to create chargeable sessions.{" "}
                    <Link to="/billing" className="font-semibold text-brand-fg hover:underline">
                      Add funds
                    </Link>
                  </Alert>
                )}
                {import.meta.env.DEV && chargeable && (
                  <Checkbox
                    name="simulateLow"
                    checked={lowBalance}
                    onChange={(event) => setLowBalance(event.target.checked)}
                    label={<span className="text-xs">Demo only: simulate a low balance</span>}
                  />
                )}
              </CardBody>
            </Card>

            {create.error && <Alert tone="danger">The session couldn't be created. Please try again.</Alert>}
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={create.loading}
              disabled={Boolean(insufficient) || Boolean(duplicate && !allowDuplicate)}
            >
              {previous ? "Start re-verification" : "Create session"}
            </Button>
            <p className="text-center text-xs text-muted">
              Creating in{" "}
              <span className="font-medium text-ink-soft">{environment === "sandbox" ? "Sandbox" : "Production"}</span>.
              Pressing twice never creates two sessions.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

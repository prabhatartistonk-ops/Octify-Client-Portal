import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, CheckCircle2 } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { DEMO_USER, workspaceName } from "../../../lib/demoData";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { CopyLink } from "../../verifications/components/CopyLink";
import { VALIDITY_OPTIONS } from "../../verifications/data/verificationsConfig";
import { KYB_PRICE } from "../data/businessConfig";
import { useStartableWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { useBusinessStore } from "../stores/useBusinessStore";
import { useWalletStore } from "../../billing/stores/useWalletStore";

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
const newId = () => `kyb_${Math.floor(2000 + Math.random() * 7000)}`;

/*
  Start a business verification from the portal (PR-061, PR-451): the representative gets a link,
  fills in the business details and uploads the evidence. Funds are reserved first (PR-306, PR-307).
  previous: the case being verified again (PR-203), if any.
*/
export function NewBusinessModal({ previous, basePath, onClose }) {
  const environment = useWorkspaceStore((state) => state.environment);
  const workspace = useWorkspaceStore((state) => state.workspaceId);
  const addCase = useBusinessStore((state) => state.addCase);
  const workflows = useStartableWorkflows("kyb").filter((item) => item.status === "Published");
  const [values, setValues] = useState({
    workflow: previous?.workflow ?? workflows[0]?.id ?? "",
    ref: previous?.ref ?? "",
    hours: "72",
  });
  const [error, setError] = useState("");
  const spendableBalance = useWalletStore((state) => state.available - state.reserved);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const sandbox = environment === "sandbox";
  const insufficient = !sandbox && spendableBalance < KYB_PRICE;
  const workflow = workflows.find((item) => item.id === values.workflow);

  async function submit() {
    if (values.ref && !/^[\w.-]{3,40}$/.test(values.ref.trim()))
      return setError("Use 3–40 letters, numbers, dots, dashes or underscores.");
    if (insufficient) return;
    setBusy(true);
    await wait();
    const id = newId();
    const now = Date.now();
    const item = {
      id,
      ref: values.ref.trim() || null,
      business: previous?.business ?? null,
      registrationNumber: previous?.registrationNumber ?? null,
      jurisdiction: previous?.jurisdiction ?? null,
      workspace: previous?.workspace ?? workspace,
      workflow: workflow.id,
      workflowVersion: workflow.version,
      environment,
      status: "waiting",
      reviewer: null,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + Number(values.hours) * 60 * 60 * 1000).toISOString(),
      url: `https://verify.octify.example/b/${id}`,
      previousCaseId: previous?.id ?? null,
      registration: [],
      documents: [],
      parties: [{ id: "p1", kind: "company", name: previous?.business ?? "Business under review", subject: true }],
      links: [],
      representatives: [],
      discrepancies: [],
      history: [
        {
          at: new Date(now).toISOString(),
          actor: DEMO_USER.name,
          action: previous ? "Re-verification started" : "Case created",
          note: previous ? `Previous case ${previous.id}` : "Link ready to send to the business",
        },
      ],
    };
    addCase(item);
    setBusy(false);
    setCreated(item);
  }

  return (
    <Modal
      title={
        <span className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-ink">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-lg font-semibold">
              {previous ? "Verify this business again" : "New business verification"}
            </span>
            <span className="mt-0.5 block text-sm font-normal text-muted">
              {previous
                ? `New case for ${previous.business}. The earlier one stays unchanged.`
                : "Send a link to the business representative"}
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
      }
      size="lg"
      onClose={() => !busy && onClose()}
      footer={
        created ? (
          <>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Link to={`${basePath}/${created.id}`} className={buttonClasses()}>
              Open case
            </Link>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="leading-tight">
              <p className="font-semibold">{sandbox ? "Free" : formatMoney(KYB_PRICE)}</p>
              <p className="text-sm text-muted">
                {sandbox ? "Sandbox · test data, never billed" : "Reserved from your prepaid wallet"}
              </p>
            </div>
            <Button loading={busy} onClick={submit} disabled={insufficient}>
              {previous ? "Start re-verification" : "Create verification"}
            </Button>
          </div>
        )
      }
    >
      {created ? (
        <div className="flex flex-col gap-5">
          <Alert tone="success" title="Business verification created">
            Send this link to the person who represents the business. It works until {formatDateTime(created.expiresAt)}
            .
          </Alert>
          <CopyLink url={created.url} />
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {[
              ["Case ID", created.id],
              ["Business reference", created.ref ?? "Not provided"],
              ["Workflow", `${workflow.name} · v${workflow.version}`],
              ["Workspace", workspaceName(created.workspace)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-0.5 text-sm break-all text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {previous && (
            <Alert tone="info">
              Links back to <span className="font-mono">{previous.id}</span>. Nothing in the earlier case is
              overwritten.
            </Alert>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Workflow"
              name="workflow"
              options={workflows.map((item) => ({
                value: item.id,
                label: `${item.name} · v${item.version}`,
                triggerLabel: item.name,
              }))}
              value={values.workflow}
              onChange={(value) => setValues((current) => ({ ...current, workflow: value }))}
              hint="Only workflows with a business verification step."
              required
            />
            <Input
              label="Business reference ID"
              name="ref"
              placeholder="e.g. BIZ-1024"
              value={values.ref}
              onChange={(event) => {
                setValues((current) => ({ ...current, ref: event.target.value }));
                setError("");
              }}
              error={error}
              hint="Optional. Lets you match the result to your records."
              className="font-mono"
            />
            <Select
              label="Link valid for"
              name="hours"
              options={VALIDITY_OPTIONS}
              value={values.hours}
              onChange={(value) => setValues((current) => ({ ...current, hours: value }))}
              hint="After this the link stops working."
            />
          </div>
          <section className="rounded-xl border border-line bg-surface-muted/40 px-4 py-3 text-sm text-ink-soft">
            <p className="font-medium text-ink">What the representative is asked for</p>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
              <li>Registered name, registration number, jurisdiction and other details the workflow needs</li>
              <li>Registration and ownership documents</li>
              <li>Owners, including companies that own the business, and the people who act for it</li>
              <li>An identity check for each required person</li>
            </ul>
          </section>
          {insufficient && (
            <Alert tone="danger" title="Not enough balance">
              New chargeable verifications are blocked until you top up.{" "}
              <Link to="/billing" className="font-semibold text-brand-fg hover:underline">
                Add funds
              </Link>
            </Alert>
          )}
          <p className="flex items-center gap-2 text-xs text-muted">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Pressing create twice never makes two cases.
          </p>
        </div>
      )}
    </Modal>
  );
}

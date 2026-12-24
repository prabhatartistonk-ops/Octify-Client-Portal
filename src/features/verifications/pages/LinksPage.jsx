import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Link2, Plus, RefreshCw, Repeat, ShieldCheck, Smartphone } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { PageHeader } from "../../../components/ui/PageHeader";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { DEMO_USER, memberName } from "../../../lib/demoData";
import { useStartableWorkflows, workflowName } from "../../workflows/stores/useWorkflowsStore";
import { formatDate, formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { VALIDITY_OPTIONS } from "../data/verificationsConfig";
import { verificationsMockService } from "../data/verificationsMockService";
import { useRecords } from "../hooks/useRecords";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { getVerificationAccess } from "../utils/access";
import { newRecord } from "../utils/records";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const STATUS_TONES = { Active: "success", Used: "neutral", Expired: "neutral" };
const REUSABLE_VALIDITY = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];
const OPEN = ["pending", "inProgress", "resubmission"];

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      aria-label={copied ? "Copied" : "Copy link"}
      className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
    >
      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </button>
  );
}

// Generate a single-use or reusable link (PR-062, PR-063).
function GenerateModal({ onClose }) {
  const published = useStartableWorkflows("kyc").filter((item) => item.status === "Published");
  const environment = useWorkspaceStore((state) => state.environment);
  const workspace = useWorkspaceStore((state) => state.workspaceId);
  const addLink = useVerificationsStore((state) => state.addLink);
  const addSession = useVerificationsStore((state) => state.addSession);
  const records = useRecords();
  const [type, setType] = useState("reusable");
  const [source, setSource] = useState("new");
  const [values, setValues] = useState({ workflow: "", session: "", ref: "", days: "30", hours: "24" });
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const create = useAsyncAction(verificationsMockService.createLink);
  const openSessions = records.filter((record) => OPEN.includes(record.status)).slice(0, 30);
  const update = (changes) => {
    setValues((current) => ({ ...current, ...changes }));
    setError("");
  };

  async function submit() {
    const needsWorkflow = type === "reusable" || source === "new";
    if (needsWorkflow && !values.workflow) return setError("Choose a published workflow.");
    if (type === "single" && source === "existing" && !values.session) return setError("Choose a session.");
    const days = type === "reusable" ? Number(values.days) : Number(values.hours) / 24;
    let session = values.session;
    let workflow = values.workflow;
    if (type === "single" && source === "new") {
      const created = await verificationsMockService.createSession({ workflow });
      const record = newRecord({
        result: created,
        workflow: published.find((item) => item.id === workflow),
        workspace: published.find((item) => item.id === workflow).workspaceId,
        ref: values.ref.trim(),
        hours: values.hours,
        environment,
        createdBy: DEMO_USER.id,
      });
      addSession(record);
      session = record.id;
    }
    if (type === "single" && source === "existing")
      workflow = records.find((record) => record.id === session)?.workflow;
    const response = await create.run({
      type,
      workflow,
      session: type === "single" ? session : undefined,
      expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: DEMO_USER.id,
    });
    if (!response.ok) return;
    addLink(response.data);
    setResult(response.data);
  }

  return (
    <Modal
      title="Generate verification link"
      description={`Created in ${environment === "sandbox" ? "Sandbox" : "Production"}`}
      size="lg"
      onClose={() => !create.loading && onClose()}
      footer={
        result ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={create.loading}>
              Cancel
            </Button>
            <Button loading={create.loading} onClick={submit}>
              Generate link
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="flex flex-col gap-3">
          <Alert tone="success" title="Link ready">
            {result.type === "reusable"
              ? "Share it anywhere. Every customer who opens it gets their own session."
              : `Tied to session ${result.session}. It stops working when that session can't take submissions.`}
          </Alert>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-muted/50 py-1 pr-1 pl-3.5">
            <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-soft">{result.url}</span>
            <CopyButton value={result.url} />
          </div>
          <p className="text-xs text-muted">Expires {formatDate(result.expiresAt)}.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <fieldset>
            <legend className="text-sm font-medium text-ink">Link type</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: "reusable",
                  icon: Repeat,
                  title: "Reusable",
                  text: "One link for a workflow. Each customer gets a separate session.",
                },
                { value: "single", icon: Link2, title: "Single-use", text: "Tied to one session and one customer." },
              ].map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-xl border p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-fg",
                    type === option.value ? "border-brand bg-brand-soft/40" : "border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="linkType"
                    value={option.value}
                    checked={type === option.value}
                    onChange={() => {
                      setType(option.value);
                      setError("");
                    }}
                    className="sr-only"
                  />
                  <option.icon className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{option.title}</span>
                    <span className="block text-xs text-muted">{option.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {type === "single" && (
            <Select
              label="Session"
              name="source"
              options={[
                { value: "new", label: "Create a new session" },
                { value: "existing", label: "Use an open session" },
              ]}
              value={source}
              onChange={(value) => {
                setSource(value);
                setError("");
              }}
            />
          )}

          {type === "single" && source === "existing" ? (
            <Select
              label="Open session"
              name="session"
              searchable
              placeholder="Choose a session"
              options={openSessions.map((record) => ({
                value: record.id,
                label: `${record.id} · ${record.ref ?? "no reference"}`,
                description: workflowName(record.workflow),
              }))}
              value={values.session}
              onChange={(session) => update({ session })}
              error={error}
              required
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                label="Workflow"
                name="workflow"
                placeholder="Choose a workflow"
                options={published.map((workflow) => ({
                  value: workflow.id,
                  label: `${workflow.name} · v${workflow.version}`,
                }))}
                value={values.workflow}
                onChange={(workflow) => update({ workflow })}
                error={error}
                hint={workspace ? "Only published workflows can be used." : undefined}
                required
              />
              {type === "single" ? (
                <Input
                  label="Customer reference ID"
                  name="ref"
                  value={values.ref}
                  onChange={(event) => update({ ref: event.target.value })}
                  hint="Optional"
                  className="font-mono"
                />
              ) : (
                <Select
                  label="Link valid for"
                  name="days"
                  options={REUSABLE_VALIDITY}
                  value={values.days}
                  onChange={(days) => update({ days })}
                />
              )}
            </div>
          )}

          {type === "single" && source === "new" && (
            <Select
              label="Link valid for"
              name="hours"
              options={VALIDITY_OPTIONS}
              value={values.hours}
              onChange={(hours) => update({ hours })}
            />
          )}
          {create.error && <Alert tone="danger">The link couldn't be created. Please try again.</Alert>}
        </div>
      )}
    </Modal>
  );
}

const RULES = [
  {
    icon: Repeat,
    text: "Every customer who opens a reusable link gets a separate session. Earlier customers' details are never shown.",
  },
  {
    icon: Link2,
    text: "A single-use link stops working as soon as its session can't take submissions (completed, expired or cancelled).",
  },
  { icon: RefreshCw, text: "Customers can come back to an unfinished session while it's still valid." },
  { icon: Smartphone, text: "They can move from a computer to a phone by scanning a QR code." },
  {
    icon: ShieldCheck,
    text: "The continue-on-phone pass is temporary and works once, so it can't be reused by someone else.",
  },
];

// 5.3 Verification links (PR-062, PR-063, PR-065, PR-066).
export default function LinksPage() {
  const [params, setParams] = useSearchParams();
  const role = useAuthStore((state) => state.user?.role);
  const access = getVerificationAccess(role);
  const links = useVerificationsStore((state) => state.links);
  const [createOpen, setCreateOpen] = useState(() => params.get("new") === "1");
  const generating = createOpen && access.canCreate;
  // Opening is local state so the dialog appears at once; ?new=1 only opens it when arriving from another page.
  const closeCreate = () => {
    setCreateOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  return (
    <>
      <Link
        to="/verifications/users"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        User verifications
      </Link>
      <PageHeader
        title="Verification links"
        description="Links you send to customers to start a verification."
        actions={
          access.canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Generate link
            </Button>
          )
        }
      />

      <div className="grid gap-6 2xl:grid-cols-3">
        <section
          aria-label="Verification links"
          className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface 2xl:col-span-2"
        >
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[760px] text-left text-sm">
              <THead className="text-xs text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="px-5 py-3 font-medium">
                    Link
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Type
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Workflow
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Sessions
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Expires
                  </Th>
                  <Th scope="col" className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line whitespace-nowrap">
                {links.map((link) => (
                  <Tr key={link.id}>
                    <Td className="px-5 py-3">
                      <span className="block font-mono text-xs text-ink">{link.id}</span>
                      <span className="block text-xs text-muted">By {memberName(link.createdBy)}</span>
                    </Td>
                    <Td className="px-3 py-3 text-ink-soft">
                      {link.type === "reusable" ? (
                        "Reusable"
                      ) : (
                        <>
                          Single-use ·{" "}
                          <Link
                            to={`/verifications/users/${link.session}`}
                            className="font-mono text-xs text-brand-fg hover:underline"
                          >
                            {link.session}
                          </Link>
                        </>
                      )}
                    </Td>
                    <Td className="px-3 py-3 text-ink-soft">{workflowName(link.workflow)}</Td>
                    <Td className="px-3 py-3 text-ink tabular-nums">{formatNumber(link.sessionsCreated)}</Td>
                    <Td className="px-3 py-3">
                      <Badge tone={STATUS_TONES[link.status]} dot>
                        {link.status}
                      </Badge>
                    </Td>
                    <Td className="px-3 py-3 text-muted">{formatDate(link.expiresAt)}</Td>
                    <Td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {link.status === "Active" && <CopyButton value={link.url} />}
                      </div>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </section>

        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Link2 className="size-4 text-muted" aria-hidden="true" />
                How links behave
              </span>
            }
          />
          <CardBody>
            <ul className="flex flex-col gap-3.5">
              {RULES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3 text-sm text-ink-soft">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <AnimatePresence>{generating && <GenerateModal onClose={closeCreate} />}</AnimatePresence>
    </>
  );
}

import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_USER, DEMO_WORKSPACES } from "../../../lib/demoData";
import { cn } from "../../../lib/utils";
import { config as makeConfig, defaultSettings } from "../data/workflowsDemo";
import { useWorkflowsStore } from "../stores/useWorkflowsStore";

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

function Footer({ busy, onClose, label, variant, onConfirm, disabled }) {
  return (
    <>
      <Button variant="outline" onClick={onClose} disabled={busy}>
        Cancel
      </Button>
      <Button variant={variant} loading={busy} disabled={disabled} onClick={onConfirm}>
        {label}
      </Button>
    </>
  );
}

const TYPES = [
  { value: "kyc", title: "Customer (KYC)", text: "Verify people: ID, face, contact details and more." },
  { value: "kyb", title: "Business (KYB)", text: "Verify companies: registration, owners and representatives." },
];

// 7.2 Create workflow (PR-046). Starts as a Draft with customer consent already in place.
export function CreateWorkflowModal({ workspace, workflows, onClose, onCreated }) {
  const createWorkflow = useWorkflowsStore((state) => state.createWorkflow);
  const [values, setValues] = useState({
    name: "",
    description: "",
    type: "kyc",
    workspaceId: workspace,
    start: "blank",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const templates = workflows.filter((item) => item.type === values.type && item.status !== "Archived");
  const change = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };

  async function confirm() {
    const found = {};
    if (!values.name.trim()) found.name = "Give the workflow a name.";
    else if (workflows.some((item) => item.name.toLowerCase() === values.name.trim().toLowerCase()))
      found.name = "A workflow with this name already exists.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    await wait();
    const template = templates.find((item) => item.id === values.start);
    const consent = { key: "consent", mode: "Mandatory", settings: defaultSettings("consent") };
    const base =
      values.type === "kyb"
        ? [consent, { key: "kyb", mode: "Mandatory", settings: defaultSettings("kyb") }]
        : [consent, { key: "document", mode: "Mandatory", settings: defaultSettings("document") }];
    const id = `wf_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();
    createWorkflow({
      id,
      name: values.name.trim(),
      description: values.description.trim(),
      workspaceId: values.workspaceId,
      type: values.type,
      status: "Draft",
      version: 0,
      config: template ? (template.draft?.config ?? template.config) : makeConfig({ steps: base, countries: [] }),
      draft: null,
      versions: [],
      createdAt: now,
      updatedAt: now,
      updatedBy: DEMO_USER.id,
    });
    setBusy(false);
    onCreated(id);
  }

  return (
    <Modal
      title="Create workflow"
      description="It starts as a draft. Nothing changes for customers until you publish."
      size="lg"
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Create and open builder" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-medium text-ink">Who it verifies</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {TYPES.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-fg",
                  values.type === option.value
                    ? "border-brand bg-brand-soft/40"
                    : "border-line-strong hover:border-ink/30",
                )}
              >
                <input
                  type="radio"
                  name="workflowType"
                  value={option.value}
                  checked={values.type === option.value}
                  onChange={() => change({ type: option.value, start: "blank" })}
                  className="mt-0.5 size-4 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">{option.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{option.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Workflow name"
            name="name"
            value={values.name}
            onChange={(event) => change({ name: event.target.value })}
            error={errors.name}
            maxLength={60}
            required
          />
          <Select
            label="Workspace"
            name="workspaceId"
            options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
            value={values.workspaceId}
            onChange={(workspaceId) => change({ workspaceId })}
            required
          />
        </div>
        <Textarea
          label="Description"
          name="description"
          rows={2}
          maxLength={200}
          value={values.description}
          onChange={(event) => change({ description: event.target.value })}
          hint="What it's for and who goes through it. Needed before publishing."
        />
        <Select
          label="Start from"
          name="start"
          options={[
            { value: "blank", label: "Blank workflow", description: "Consent and the main check only" },
            ...templates.map((item) => ({
              value: item.id,
              label: `Copy of ${item.name}`,
              description: `Steps and rules of version ${item.version || "draft"}`,
            })),
          ]}
          value={values.start}
          onChange={(start) => change({ start })}
        />
      </div>
    </Modal>
  );
}

// Duplicate (PR-060): the copy gets its own ID and version history.
export function DuplicateModal({ workflow, onClose, onDone }) {
  const duplicate = useWorkflowsStore((state) => state.duplicate);
  const [name, setName] = useState(`${workflow.name} (copy)`);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function confirm() {
    if (!name.trim()) return setError("Give the copy a name.");
    setBusy(true);
    await wait();
    const id = duplicate(workflow.id, name.trim());
    setBusy(false);
    onDone(id);
  }
  return (
    <Modal
      title="Duplicate workflow"
      description={workflow.name}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Duplicate" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-3">
        <Input
          label="Name of the copy"
          name="copyName"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          error={error}
          required
        />
        <p className="text-sm text-muted">
          The copy starts as a draft with its own ID and history. The original isn't changed.
        </p>
      </div>
    </Modal>
  );
}

const STATUS_ACTIONS = {
  deactivate: {
    title: "Deactivate workflow?",
    status: "Inactive",
    label: "Deactivate",
    variant: "danger",
    text: "New sessions can't use it until it's reactivated. Sessions already started finish on their version.",
  },
  archive: {
    title: "Archive workflow?",
    status: "Archived",
    label: "Archive",
    variant: "danger",
    text: "It moves out of everyday lists and can't start sessions. Its history and existing sessions are kept.",
  },
  reactivate: {
    title: "Reactivate workflow?",
    status: "Published",
    label: "Reactivate",
    text: "Its last published version can start new sessions again.",
  },
  restoreDraft: {
    title: "Restore as draft?",
    status: "Draft",
    label: "Restore",
    text: "It was never published, so it comes back as a draft you can keep building.",
  },
};

// Deactivate, archive or reactivate (PR-059). Only authorised users get here.
export function StatusModal({ workflow, action, onClose }) {
  const setStatus = useWorkflowsStore((state) => state.setStatus);
  const [busy, setBusy] = useState(false);
  const info = STATUS_ACTIONS[action];
  async function confirm() {
    setBusy(true);
    await wait();
    setStatus(workflow.id, info.status);
    setBusy(false);
    onClose();
  }
  return (
    <Modal
      title={info.title}
      description={workflow.name}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label={info.label} variant={info.variant} onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm text-ink-soft">{info.text}</p>
        {action === "reactivate" && workflow.draft && (
          <Alert tone="info">Its unpublished draft stays a draft. Publish it separately when it's ready.</Alert>
        )}
      </div>
    </Modal>
  );
}

// Edit name, description and workspace (PR-046). Names stay unique; the type can't change after creation.
export function DetailsModal({ workflow, workflows, onClose }) {
  const saveDetails = useWorkflowsStore((state) => state.saveDetails);
  const [values, setValues] = useState({
    name: workflow.name,
    description: workflow.description ?? "",
    workspaceId: workflow.workspaceId,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function confirm() {
    const name = values.name.trim();
    if (!name) return setError("Give the workflow a name.");
    if (workflows.some((item) => item.id !== workflow.id && item.name.toLowerCase() === name.toLowerCase()))
      return setError("A workflow with this name already exists.");
    setBusy(true);
    await wait();
    saveDetails(workflow.id, { ...values, name, description: values.description.trim() });
    setBusy(false);
    onClose();
  }
  return (
    <Modal
      title="Edit details"
      description={workflow.type === "kyb" ? "Business (KYB) workflow" : "Customer (KYC) workflow"}
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Save" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-5">
        <Input
          label="Workflow name"
          name="name"
          value={values.name}
          onChange={(event) => {
            setValues((current) => ({ ...current, name: event.target.value }));
            setError("");
          }}
          error={error}
          maxLength={60}
          required
        />
        <Select
          label="Workspace"
          name="workspaceId"
          options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
          value={values.workspaceId}
          onChange={(workspaceId) => setValues((current) => ({ ...current, workspaceId }))}
          hint={workflow.versions.length ? "Sessions already started stay in their workspace." : undefined}
          required
        />
        <Textarea
          label="Description"
          name="description"
          rows={3}
          maxLength={200}
          value={values.description}
          onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
          hint="Needed before publishing."
        />
      </div>
    </Modal>
  );
}

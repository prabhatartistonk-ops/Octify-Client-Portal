import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/Textarea";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { Person } from "../../team/components/TeamParts";
import { FixedRules, Segmented, Switch } from "../../workflows/components/builder/parts";
import { ARCHIVE_RULES, DEACTIVATE_RULES, DESCRIPTION_MAX, PLAN_LIMITS } from "../data/workspacesConfig";
import { useOrgWorkspaces } from "../stores/useOrgWorkspaces";
import { workspaceErrors } from "../utils/workspaces";

const EMPTY = { name: "", description: "", limits: { verifications: null, spend: null }, storage: "octify" };

// 13.2 Create or edit a workspace (PR-030, PR-032, PR-034).
export function WorkspaceFormModal({ workspace, userId, onClose, onSaved }) {
  const workspaces = useOrgWorkspaces((state) => state.workspaces);
  const create = useOrgWorkspaces((state) => state.create);
  const update = useOrgWorkspaces((state) => state.update);
  const [values, setValues] = useState(
    workspace
      ? {
          name: workspace.name,
          description: workspace.description,
          limits: workspace.limits,
          storage: workspace.storage,
        }
      : EMPTY,
  );
  const [submitted, setSubmitted] = useState(false);
  const errors = workspaceErrors(values, workspaces, workspace?.id);
  const setLimit = (key, value) =>
    setValues((current) => ({ ...current, limits: { ...current.limits, [key]: value } }));
  const show = (key) => (submitted ? errors[key] : "");

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    const clean = { ...values, name: values.name.trim(), description: values.description.trim() };
    if (workspace) {
      update(workspace.id, clean, userId);
      onSaved(workspace.id, `${clean.name} was saved.`);
    } else onSaved(create(clean, userId), `${clean.name} was created. Assign team members so they can reach it.`);
  }

  return (
    <Modal
      title={workspace ? "Workspace settings" : "Create a workspace"}
      description="A workspace keeps its own records, workflows, keys, webhooks, reports and usage apart from the others."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="workspace-form">
            {workspace ? "Save" : "Create workspace"}
          </Button>
        </>
      }
    >
      <form id="workspace-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Input
          label="Name"
          required
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          error={show("name")}
          placeholder="For example, Business Accounts"
        />
        <Textarea
          label="Description"
          hint="Helps your team pick the right workspace."
          maxLength={DESCRIPTION_MAX}
          rows={2}
          value={values.description}
          onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
          error={show("description")}
        />

        <fieldset className="flex flex-col gap-4 rounded-xl border border-line p-4">
          <legend className="px-1 text-sm font-medium text-ink">Monthly limits</legend>
          <p className="-mt-2 text-xs text-muted">
            Your {PLAN_LIMITS.plan} plan allows up to {PLAN_LIMITS.verificationsPerWorkspace.toLocaleString()}{" "}
            verifications per workspace each month. When a limit is reached, new sessions in this workspace stop until
            next month.
          </p>
          <Switch
            label="Limit verifications"
            checked={values.limits.verifications != null}
            onChange={(on) => setLimit("verifications", on ? 1000 : null)}
          />
          {values.limits.verifications != null && (
            <Input
              label="Verifications per month"
              type="number"
              min={1}
              max={PLAN_LIMITS.verificationsPerWorkspace}
              value={values.limits.verifications}
              onChange={(event) =>
                setLimit("verifications", event.target.value === "" ? 0 : Number(event.target.value))
              }
              error={show("verifications")}
            />
          )}
          <Switch
            label="Limit spending"
            hint="Also shown in Wallet & Billing."
            checked={values.limits.spend != null}
            onChange={(on) => setLimit("spend", on ? 100000 : null)}
          />
          {values.limits.spend != null && (
            <Input
              label="Spending per month"
              type="number"
              min={1}
              step="0.01"
              startAdornment="$"
              value={values.limits.spend / 100}
              onChange={(event) => setLimit("spend", Math.round(Number(event.target.value || 0) * 100))}
              error={show("spend")}
            />
          )}
        </fieldset>

        <div>
          <p className="text-sm font-medium text-ink">Where its verification data is stored</p>
          <p className="mb-2 text-xs text-muted">
            Your own storage is set up under Storage. Changing this only affects new sessions.
          </p>
          <Segmented
            label="Storage"
            group="ws-storage"
            options={[
              { value: "octify", label: "Octify storage" },
              { value: "company", label: "Your company storage" },
            ]}
            value={values.storage}
            onChange={(storage) => setValues((current) => ({ ...current, storage }))}
          />
        </div>
      </form>
    </Modal>
  );
}

const STATUS_COPY = {
  deactivate: { title: "Deactivate this workspace?", rules: DEACTIVATE_RULES, button: "Deactivate", tone: "danger" },
  activate: {
    title: "Activate this workspace?",
    rules: ["New sessions can start again and its API keys work again."],
    button: "Activate",
    tone: "primary",
  },
  archive: { title: "Archive this workspace?", rules: ARCHIVE_RULES, button: "Archive workspace", tone: "danger" },
};

// Activate, deactivate or archive (PR-032). Archiving asks for the name, as it can't be undone.
export function StatusChangeModal({ type, workspace, blocked, onClose, onConfirm }) {
  const [typed, setTyped] = useState("");
  const copy = STATUS_COPY[type];
  const ready = type !== "archive" || typed.trim() === workspace.name;
  return (
    <Modal
      title={copy.title}
      description={workspace.name}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {blocked ? "Close" : "Cancel"}
          </Button>
          {!blocked && (
            <Button variant={copy.tone} disabled={!ready} onClick={onConfirm}>
              {copy.button}
            </Button>
          )}
        </>
      }
    >
      {blocked ? (
        <Alert tone="warning">{blocked}</Alert>
      ) : (
        <div className="flex flex-col gap-4">
          <FixedRules title="What happens" items={copy.rules} />
          {type === "archive" && (
            <Input
              label={`Type ${workspace.name} to confirm`}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
            />
          )}
        </div>
      )}
    </Modal>
  );
}

// Assign team members to a workspace (PR-032). Admins already reach every workspace.
export function AssignMembersModal({ workspace, userId, onClose, onSaved }) {
  const members = useTeamStore((state) => state.members);
  const setWorkspaces = useTeamStore((state) => state.setWorkspaces);
  const people = members.filter((member) => member.status !== "Removed" && member.role !== "Admin");
  const [picked, setPicked] = useState(
    people.filter((member) => member.workspaces.includes(workspace.id)).map((member) => member.id),
  );

  function save() {
    people.forEach((member) => {
      const has = member.workspaces.includes(workspace.id);
      const wants = picked.includes(member.id);
      if (has !== wants)
        setWorkspaces(
          member.id,
          wants ? [...member.workspaces, workspace.id] : member.workspaces.filter((id) => id !== workspace.id),
          userId,
        );
    });
    onSaved();
  }

  return (
    <Modal
      title="Assign team members"
      description={`Who can reach ${workspace.name}. Admins can always reach every workspace.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <ul className="flex flex-col divide-y divide-line">
        {people.map((member) => (
          <li key={member.id} className="flex items-center gap-3 py-2.5">
            <Checkbox
              aria-label={`Give ${member.name} access`}
              checked={picked.includes(member.id)}
              onChange={() =>
                setPicked((current) =>
                  current.includes(member.id) ? current.filter((id) => id !== member.id) : [...current, member.id],
                )
              }
            />
            <div className="min-w-0 flex-1">
              <Person name={member.name} email={member.email} muted={member.status !== "Active"} />
            </div>
            <span className="text-xs text-muted">{member.status === "Disabled" ? "Disabled" : member.role}</span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

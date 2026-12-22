import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Database, KeyRound, Settings2, Users, Webhook, Workflow } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatDate, formatMoney } from "../../../lib/formatters";
import { useDevStore } from "../../developers/stores/useDevStore";
import { keyStatus } from "../../developers/utils/dev";
import { Avatar } from "../../team/components/TeamParts";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { AssignMembersModal, StatusChangeModal, WorkspaceFormModal } from "../components/WorkspaceModals";
import { UsageBar, WorkspaceStatus } from "../components/WorkspaceParts";
import { PLAN_LIMITS } from "../data/workspacesConfig";
import { useWorkspaceAccess } from "../hooks/useWorkspaceAccess";
import { useOrgWorkspaces } from "../stores/useOrgWorkspaces";

const FLOW_TONES = { Published: "success", Draft: "neutral", Inactive: "warning", Archived: "neutral" };

// 13.2 One workspace: usage, people, workflows, integrations, storage and plan limits (PR-030 to PR-034).
export default function WorkspaceDetailPage() {
  const { workspaceId } = useParams();
  const location = useLocation();
  const { userId, isAdmin, workspaces } = useWorkspaceAccess();
  const all = useOrgWorkspaces((state) => state.workspaces);
  const setActive = useOrgWorkspaces((state) => state.setActive);
  const archive = useOrgWorkspaces((state) => state.archive);
  const members = useTeamStore((state) => state.members);
  const keys = useDevStore((state) => state.keys);
  const endpoints = useDevStore((state) => state.endpoints);
  const workflows = useWorkflows();
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(
    location.state?.created ? "Workspace created. Assign team members so they can reach it." : "",
  );

  const workspace = workspaces.find((item) => item.id === workspaceId);
  if (!workspace) return <Navigate to="/workspaces/list" replace />;

  const archived = workspace.status === "Archived";
  const editable = isAdmin && !archived;
  const people = members.filter(
    (member) => member.status !== "Removed" && (member.role === "Admin" || member.workspaces.includes(workspace.id)),
  );
  const flows = workflows.filter((flow) => flow.workspaceId === workspace.id);
  const wsKeys = keys.filter(
    (key) => key.workspace === workspace.id && ["Active", "Expiring soon"].includes(keyStatus(key)),
  );
  const wsHooks = endpoints.filter((item) => item.workspace === workspace.id);
  const activeCount = all.filter((item) => item.status === "Active").length;

  function confirmStatus() {
    if (dialog.type === "archive") archive(workspace.id, userId);
    else setActive(workspace.id, dialog.type === "activate", userId);
    setNotice(
      {
        archive: "Workspace archived. Its records stay available for audit.",
        activate: "Workspace activated.",
        deactivate: "Workspace deactivated. New sessions can't start in it.",
      }[dialog.type],
    );
    setDialog(null);
  }
  const statusBlocked =
    dialog?.type === "activate" && activeCount >= PLAN_LIMITS.activeWorkspaces
      ? `Your ${PLAN_LIMITS.plan} plan includes ${PLAN_LIMITS.activeWorkspaces} active workspaces and they're all in use. Deactivate another one first.`
      : ["deactivate", "archive"].includes(dialog?.type) && workspace.status === "Active" && activeCount === 1
        ? "Your company needs at least one active workspace. Create or activate another one first."
        : "";

  return (
    <div className="flex flex-col gap-5">
      <Link
        to="/workspaces/list"
        className="flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All workspaces
      </Link>

      <section className="flex flex-wrap items-start gap-4 rounded-2xl border border-line bg-surface p-5">
        <div className="min-w-0 flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold text-ink">{workspace.name}</h2>
            <WorkspaceStatus status={workspace.status} />
          </div>
          <p className="mt-1 text-sm text-ink-soft">{workspace.description || "No description"}</p>
          <p className="mt-2 text-xs text-muted">
            Created {formatDate(workspace.createdAt)} by{" "}
            {members.find((member) => member.id === workspace.createdBy)?.name ?? "your team"} · {workspace.environment}
          </p>
        </div>
        {editable && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setDialog({ type: "edit" })}>
              <Settings2 className="size-4" aria-hidden="true" />
              Settings
            </Button>
            <ActionMenu
              label="Workspace actions"
              items={[
                workspace.status === "Active"
                  ? { label: "Deactivate", onSelect: () => setDialog({ type: "deactivate" }) }
                  : { label: "Activate", onSelect: () => setDialog({ type: "activate" }) },
                { label: "Archive", danger: true, onSelect: () => setDialog({ type: "archive" }) },
              ]}
            />
          </div>
        )}
      </section>

      {notice && <Alert tone="success">{notice}</Alert>}
      {workspace.status === "Inactive" && (
        <Alert tone="warning" title="This workspace is inactive">
          New sessions can't start and its API keys are refused.{" "}
          {isAdmin ? "Activate it to start again." : "Ask an Admin to activate it."}
        </Alert>
      )}
      {archived && (
        <Alert tone="info" title={`Archived on ${formatDate(workspace.archivedAt)}`}>
          {(workspace.records ?? 0).toLocaleString()} verification records, decisions, audit logs and billing history
          are kept for audit and legal purposes. Nothing here can be changed.
        </Alert>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <Section title="Usage this month" description="Counted for this workspace only.">
          <div className="flex flex-col gap-4">
            <UsageBar
              label="Verifications"
              used={workspace.usage.verifications}
              limit={workspace.limits.verifications}
            />
            <UsageBar
              label="Spending"
              used={workspace.usage.spend}
              limit={workspace.limits.spend}
              format={formatMoney}
            />
            <UsageBar label="Team members" used={people.length} limit={PLAN_LIMITS.membersPerWorkspace} />
            <UsageBar label="API keys" used={wsKeys.length} limit={PLAN_LIMITS.apiKeysPerWorkspace} />
          </div>
        </Section>

        <Section
          title="Team members"
          description="Only these people can open this workspace's records and settings."
          action={
            editable && (
              <Button size="sm" variant="outline" onClick={() => setDialog({ type: "assign" })}>
                <Users className="size-4" aria-hidden="true" />
                Assign
              </Button>
            )
          }
        >
          <ul className="-my-1 flex flex-col divide-y divide-line">
            {people.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={member.name} className="size-8" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{member.name}</span>
                <span className="text-xs text-muted">
                  {member.status === "Disabled"
                    ? "Disabled"
                    : member.role === "Admin"
                      ? "Admin, all workspaces"
                      : member.role}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          title="Workflows"
          action={
            <Link to="/workflows" className="text-sm font-semibold text-brand-fg hover:underline">
              Open workflows
            </Link>
          }
        >
          {flows.length === 0 ? (
            <p className="text-sm text-muted">No workflows yet.</p>
          ) : (
            <ul className="-my-1 flex flex-col divide-y divide-line">
              {flows.map((flow) => (
                <li key={flow.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <Workflow className="size-4 text-muted" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-ink">{flow.name}</span>
                  <Badge tone={FLOW_TONES[flow.status]}>{flow.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Integrations and storage">
          <ul className="-my-1 flex flex-col divide-y divide-line text-sm">
            <li className="flex items-center gap-3 py-2.5">
              <KeyRound className="size-4 text-muted" aria-hidden="true" />
              <span className="flex-1 text-ink">API keys</span>
              <Link to="/developers/keys" className="text-ink-soft hover:text-ink hover:underline">
                {wsKeys.length} {wsKeys.length === 1 ? "key" : "keys"}
              </Link>
            </li>
            <li className="flex items-center gap-3 py-2.5">
              <Webhook className="size-4 text-muted" aria-hidden="true" />
              <span className="flex-1 text-ink">Webhook endpoints</span>
              <Link to="/developers/webhooks" className="text-ink-soft hover:text-ink hover:underline">
                {wsHooks.length} of {PLAN_LIMITS.webhooksPerWorkspace}
              </Link>
            </li>
            <li className="flex items-center gap-3 py-2.5">
              <Database className="size-4 text-muted" aria-hidden="true" />
              <span className="flex-1 text-ink">Verification data</span>
              <Link to="/storage/overview" className="text-ink-soft hover:text-ink hover:underline">
                {workspace.storage === "company" ? "Your company storage" : "Octify storage"}
              </Link>
            </li>
          </ul>
        </Section>
      </div>

      <FixedRules
        title="Kept separate from other workspaces"
        items={[
          "Verification records, workflows, API keys, webhooks, reports, usage and storage settings belong to one workspace.",
          "An API key made here can't read or change anything in another workspace.",
          "People only reach the workspaces they're assigned to. Admins reach all of them.",
        ]}
      />

      <AnimatePresence>
        {dialog?.type === "edit" && (
          <WorkspaceFormModal
            workspace={workspace}
            userId={userId}
            onClose={() => setDialog(null)}
            onSaved={(id, text) => {
              setNotice(text);
              setDialog(null);
            }}
          />
        )}
        {dialog?.type === "assign" && (
          <AssignMembersModal
            workspace={workspace}
            userId={userId}
            onClose={() => setDialog(null)}
            onSaved={() => {
              setNotice("Team members updated.");
              setDialog(null);
            }}
          />
        )}
        {["activate", "deactivate", "archive"].includes(dialog?.type) && (
          <StatusChangeModal
            type={dialog.type}
            workspace={workspace}
            blocked={statusBlocked}
            onClose={() => setDialog(null)}
            onConfirm={confirmStatus}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

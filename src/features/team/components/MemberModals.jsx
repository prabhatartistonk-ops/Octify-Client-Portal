import { useState } from "react";
import { LogOut, ShieldCheck, UserX } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { formatDate } from "../../../lib/formatters";
import { DEFAULT_ROLES, ENTERPRISE_FEATURES, PERMISSIONS, SENSITIVE_ROLES } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { fromRoleOption, permissionsOf, roleLabel, roleOptions, timeAgo } from "../utils/team";
import { MemberStatus, Person, WorkspacePicker } from "./TeamParts";

const SENSITIVE = PERMISSIONS.filter((item) => item.sensitive).map((item) => item.key);

// A change that gives someone Admin or a sensitive action they didn't have goes to a second person (PR-040).
function needsApproval(member, next, roles) {
  if (!ENTERPRISE_FEATURES) return false;
  const before = permissionsOf(member, roles);
  const after = permissionsOf(next, roles);
  return (
    (SENSITIVE_ROLES.includes(next.role) && member.role !== next.role) ||
    after.some((key) => SENSITIVE.includes(key) && !before.includes(key))
  );
}

// 13.4 Manage one person: role, workspaces, sessions and access (PR-039).
export function MemberModal({ member, onClose, onAction, onDone }) {
  const { userId, canManageTeam } = useTeamContext();
  const roles = useTeamStore((state) => state.roles);
  const changeRole = useTeamStore((state) => state.changeRole);
  const setWorkspaces = useTeamStore((state) => state.setWorkspaces);
  const requestApproval = useTeamStore((state) => state.requestApproval);
  const approvals = useTeamStore((state) => state.approvals);
  const [now] = useState(() => Date.now());
  const [role, setRole] = useState(member.customRole ?? member.role);
  const [workspaces, setPicked] = useState(member.workspaces);
  const [error, setError] = useState("");

  const self = member.id === userId;
  const editable = canManageTeam && !self && member.status !== "Removed";
  const next = fromRoleOption(role, roles);
  const roleChanged = next.role !== member.role || next.customRole !== member.customRole;
  const nextIsAdmin = next.role === "Admin";
  const workspacesChanged = !nextIsAdmin && [...workspaces].sort().join() !== [...member.workspaces].sort().join();
  const waiting = approvals.find(
    (item) => item.status === "Waiting" && item.type === "permission" && item.payload?.memberId === member.id,
  );
  const approval = roleChanged && needsApproval(member, next, roles);

  function save() {
    if (!nextIsAdmin && !workspaces.length) return setError("Pick at least one workspace.");
    const label = roleLabel(next, roles);
    if (workspacesChanged) setWorkspaces(member.id, workspaces, userId);
    if (roleChanged && approval) {
      requestApproval(
        {
          type: "permission",
          summary: nextIsAdmin ? `Make ${member.name} an Admin` : `Give ${member.name} the ${label} role`,
          detail: `Currently ${roleLabel(member, roles)}.`,
          payload: { memberId: member.id, ...next },
        },
        userId,
      );
      return onDone(
        `Sent for approval. ${member.name} keeps the ${roleLabel(member, roles)} role until another Admin approves.`,
      );
    }
    if (roleChanged) changeRole(member.id, next.role, next.customRole, userId, label);
    onDone(`${member.name}'s access was updated.`);
  }

  return (
    <Modal
      title="Manage team member"
      size="lg"
      onClose={onClose}
      footer={
        editable ? (
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!roleChanged && !workspacesChanged}>
              {approval ? "Ask for approval" : "Save changes"}
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Person name={member.name} email={member.email} you={self} />
          <MemberStatus status={member.status} />
        </div>
        <dl className="grid gap-4 rounded-xl bg-surface-muted/60 p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted">Joined</dt>
            <dd className="text-ink">{formatDate(member.joinedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Last active</dt>
            <dd className="text-ink">{timeAgo(member.lastActiveAt, now)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Two-factor sign-in</dt>
            <dd className={member.twoFactor ? "text-success" : "text-warning"}>
              {member.twoFactor ? "On" : "Not set up"}
            </dd>
          </div>
        </dl>

        {self && <Alert tone="info">You can't change your own role or access. Ask another Admin.</Alert>}
        {waiting && (
          <Alert tone="warning">
            Waiting for approval: {waiting.summary.charAt(0).toLowerCase() + waiting.summary.slice(1)}.
          </Alert>
        )}

        <div className="flex flex-col gap-5">
          <Select
            label="Role"
            hint={
              roles.find((item) => item.id === next.customRole)?.description ?? DEFAULT_ROLES[next.role]?.description
            }
            options={roleOptions(roles)}
            value={role}
            onChange={setRole}
            disabled={!editable || Boolean(waiting)}
            menuClassName="w-full"
          />
          {approval && (
            <Alert tone="warning" title="Needs a second approval">
              This gives {member.name} more sensitive access. Another Admin must approve it before it takes effect.
            </Alert>
          )}
          {member.status !== "Removed" && (
            <WorkspacePicker
              allForAdmin={nextIsAdmin}
              disabled={!editable}
              value={workspaces}
              onChange={(value) => {
                setPicked(value);
                setError("");
              }}
              error={error}
            />
          )}
        </div>

        {editable && (
          <section className="flex flex-col gap-3 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">Sign-in and access</h3>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
              <p className="text-sm text-ink-soft">
                {member.sessions
                  ? `${member.sessions} active ${member.sessions === 1 ? "session" : "sessions"}`
                  : "No active sessions"}
              </p>
              <Button
                size="sm"
                variant="outline"
                disabled={!member.sessions}
                onClick={() => onAction("sessions", member)}
              >
                <LogOut className="size-4" aria-hidden="true" />
                End all sessions
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAction(member.status === "Disabled" ? "enable" : "disable", member)}
              >
                {member.status === "Disabled" ? (
                  <ShieldCheck className="size-4" aria-hidden="true" />
                ) : (
                  <UserX className="size-4" aria-hidden="true" />
                )}
                {member.status === "Disabled" ? "Turn access back on" : "Disable"}
              </Button>
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => onAction("remove", member)}>
                Remove from team
              </Button>
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}

const CONFIRM = {
  sessions: {
    title: "End all sessions?",
    text: (name) => `${name} is signed out on every device straight away. They can sign in again.`,
    button: "End sessions",
  },
  disable: {
    title: "Disable this person?",
    text: (name) =>
      `${name} loses access straight away and is signed out everywhere. Their records and activity stay. You can turn access back on later.`,
    button: "Disable",
  },
  enable: {
    title: "Turn access back on?",
    text: (name) => `${name} can sign in again with the same role and workspaces.`,
    button: "Turn on",
  },
  remove: {
    title: "Remove from the team?",
    text: (name) =>
      `${name} loses access and is signed out everywhere. Everything they did stays in the audit records under their name. To give access again, send a new invitation.`,
    button: "Remove",
  },
};

// Confirmation for access changes (PRD 60.7). Removing someone always asks first.
export function ConfirmMemberModal({ type, member, blocked, onClose, onConfirm }) {
  const copy = CONFIRM[type];
  return (
    <Modal
      title={copy.title}
      description={member.name}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {blocked ? "Close" : "Cancel"}
          </Button>
          {!blocked && (
            <Button variant={type === "remove" || type === "disable" ? "danger" : "primary"} onClick={onConfirm}>
              {copy.button}
            </Button>
          )}
        </>
      }
    >
      {blocked ? (
        <Alert tone="warning">{blocked}</Alert>
      ) : (
        <p className="text-sm text-ink-soft">{copy.text(member.name)}</p>
      )}
    </Modal>
  );
}

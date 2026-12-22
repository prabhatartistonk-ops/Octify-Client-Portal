import { useState } from "react";
import { Send } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { DEFAULT_ROLES, INVITE_EXPIRY } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { fromRoleOption, inviteEmailError, roleOptions } from "../utils/team";
import { WorkspacePicker } from "./TeamParts";

// 13.4 Invite a team member (PR-035): email, role, workspaces and how long the invitation lasts.
export function InviteModal({ onClose, onSent }) {
  const { userId } = useTeamContext();
  const members = useTeamStore((state) => state.members);
  const invites = useTeamStore((state) => state.invites);
  const roles = useTeamStore((state) => state.roles);
  const invite = useTeamStore((state) => state.invite);
  const [values, setValues] = useState({ email: "", role: "Reviewer", workspaces: [], days: "7" });
  const [submitted, setSubmitted] = useState(false);
  const [now] = useState(() => Date.now());

  const { role, customRole } = fromRoleOption(values.role, roles);
  const isAdmin = role === "Admin";
  const errors = {
    email: inviteEmailError(values.email, members, invites, now),
    workspaces: !isAdmin && !values.workspaces.length ? "Pick at least one workspace." : "",
  };
  const valid = !errors.email && !errors.workspaces;
  const custom = roles.find((item) => item.id === customRole);

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) return;
    invite(
      { email: values.email, role, customRole, workspaces: isAdmin ? [] : values.workspaces, days: values.days },
      userId,
    );
    onSent(values.email.trim().toLowerCase());
  }

  return (
    <Modal
      title="Invite a team member"
      description="They get an email with a link to set up their account. The link works once."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form">
            <Send className="size-4" aria-hidden="true" />
            Send invitation
          </Button>
        </>
      }
    >
      <form id="invite-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Input
          label="Work email"
          type="email"
          autoComplete="off"
          required
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
          error={submitted ? errors.email : ""}
          placeholder="name@company.com"
        />
        <Select
          label="Role"
          hint={custom ? custom.description : DEFAULT_ROLES[role]?.description}
          options={roleOptions(roles)}
          value={values.role}
          onChange={(value) => setValues((current) => ({ ...current, role: value }))}
          menuClassName="w-full"
        />
        {isAdmin && (
          <Alert tone="warning">
            Admins can change company settings, the team, billing and storage. Only invite people who need all of that.
          </Alert>
        )}
        <WorkspacePicker
          allForAdmin={isAdmin}
          value={values.workspaces}
          onChange={(workspaces) => setValues((current) => ({ ...current, workspaces }))}
          error={submitted ? errors.workspaces : ""}
        />
        <Select
          label="Invitation expires after"
          hint="After this the link stops working. You can send it again."
          options={INVITE_EXPIRY}
          value={values.days}
          onChange={(days) => setValues((current) => ({ ...current, days }))}
          menuClassName="w-full"
        />
      </form>
    </Modal>
  );
}

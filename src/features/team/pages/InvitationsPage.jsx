import { useMemo, useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Segmented } from "../../workflows/components/builder/parts";
import { InviteModal } from "../components/InviteModal";
import { WorkspaceChips } from "../components/TeamParts";
import { INVITE_STATUSES } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { inviteStatus, roleLabel, timeAgo, timeUntil } from "../utils/team";

const VIEWS = [
  { value: "Pending", label: "Waiting" },
  { value: "Expired", label: "Expired" },
  { value: "Accepted", label: "Accepted" },
  { value: "Cancelled", label: "Cancelled" },
];

// 13.4 Invitations (PR-035, PR-039): resend or cancel before they're accepted.
export default function InvitationsPage() {
  const { userId, canManageTeam } = useTeamContext();
  const invites = useTeamStore((state) => state.invites);
  const roles = useTeamStore((state) => state.roles);
  const members = useTeamStore((state) => state.members);
  const resendInvite = useTeamStore((state) => state.resendInvite);
  const cancelInvite = useTeamStore((state) => state.cancelInvite);
  const [now] = useState(() => Date.now());
  const [view, setView] = useState("Pending");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const withStatus = useMemo(
    () => invites.map((invite) => ({ ...invite, shown: inviteStatus(invite, now) })),
    [invites, now],
  );
  const rows = withStatus.filter((invite) => invite.shown === view);
  const counts = Object.fromEntries(
    VIEWS.map((item) => [item.value, withStatus.filter((invite) => invite.shown === item.value).length]),
  );
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Someone";

  return (
    <div className="flex flex-col gap-5">
      {notice && <Alert tone="success">{notice}</Alert>}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <Mail className="size-5 text-muted" aria-hidden="true" />
            Invitations
          </h2>
          {canManageTeam && (
            <Button size="sm" onClick={() => setDialog({ type: "invite" })}>
              <UserPlus className="size-4" aria-hidden="true" />
              Invite
            </Button>
          )}
        </header>
        <div className="border-b border-line px-3 py-3 sm:px-4">
          <Segmented
            label="Invitation status"
            group="invite-status"
            options={VIEWS.map((item) => ({ value: item.value, label: `${item.label} ${counts[item.value]}` }))}
            value={view}
            onChange={setView}
          />
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Mail className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">
              {view === "Pending"
                ? "No invitations waiting"
                : `No ${VIEWS.find((item) => item.value === view).label.toLowerCase()} invitations`}
            </p>
            <p className="max-w-sm text-sm text-muted">
              {view === "Pending"
                ? "Everyone you invited has answered. Invite someone new from here."
                : "They show up here as invitations change."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((invite) => (
              <li key={invite.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="truncate font-medium text-ink">{invite.email}</p>
                  <p className="text-xs text-muted">
                    Invited by {who(invite.invitedBy)} · {timeAgo(invite.sentAt, now)}
                  </p>
                </div>
                <div className="min-w-32 text-sm">
                  <p className="text-ink">{roleLabel(invite, roles)}</p>
                  <div className="mt-0.5 text-xs">
                    {invite.role === "Admin" ? (
                      <span className="text-ink-soft">All workspaces</span>
                    ) : (
                      <WorkspaceChips ids={invite.workspaces} />
                    )}
                  </div>
                </div>
                <div className="min-w-36 text-sm">
                  <Badge tone={INVITE_STATUSES[invite.shown]}>
                    {invite.shown === "Pending" ? "Waiting" : invite.shown}
                  </Badge>
                  <p className="mt-1 text-xs text-muted">
                    {invite.shown === "Pending" && `Expires ${timeUntil(invite.expiresAt, now)}`}
                    {invite.shown === "Expired" && `Expired ${timeAgo(invite.expiresAt, now).toLowerCase()}`}
                    {invite.shown === "Accepted" &&
                      `Account activated ${timeAgo(invite.acceptedAt, now).toLowerCase()}`}
                    {invite.shown === "Cancelled" && "The link no longer works"}
                  </p>
                </div>
                {canManageTeam && ["Pending", "Expired"].includes(invite.shown) && (
                  <div className="flex gap-2">
                    {invite.shown === "Pending" && (
                      <Button size="sm" variant="ghost" onClick={() => setDialog({ type: "cancel", invite })}>
                        Cancel
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        resendInvite(invite.id, userId);
                        setNotice(`Invitation sent to ${invite.email} again. The old link stops working.`);
                        if (invite.shown === "Expired") setView("Pending");
                      }}
                    >
                      Resend
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <AnimatePresence>
        {dialog?.type === "invite" && (
          <InviteModal
            onClose={() => setDialog(null)}
            onSent={(email) => {
              setNotice(`Invitation sent to ${email}.`);
              setView("Pending");
              setDialog(null);
            }}
          />
        )}
        {dialog?.type === "cancel" && (
          <Modal
            title="Cancel this invitation?"
            description={dialog.invite.email}
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Keep it
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    cancelInvite(dialog.invite.id, userId);
                    setNotice(`Invitation to ${dialog.invite.email} cancelled.`);
                    setDialog(null);
                  }}
                >
                  Cancel invitation
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              The link in their email stops working. You can invite them again later.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

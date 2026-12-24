import { useMemo, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { EmptyView } from "../../../components/ui/StatusViews";
import { DEFAULT_ROLES } from "../data/teamConfig";
import { ConfirmMemberModal, MemberModal } from "../components/MemberModals";
import { InviteModal } from "../components/InviteModal";
import { MemberStatus, Person, WorkspaceChips } from "../components/TeamParts";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { roleLabel, timeAgo } from "../utils/team";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const STATUS_OPTIONS = [
  { value: "current", label: "Active and disabled" },
  { value: "Active", label: "Active" },
  { value: "Disabled", label: "Disabled" },
  { value: "Removed", label: "Removed" },
];

// 13.4 Team members (PR-035, PR-039).
export default function MembersPage() {
  const { loading, failed, retry } = useListState();
  const { userId, canManageTeam } = useTeamContext();
  const members = useTeamStore((state) => state.members);
  const roles = useTeamStore((state) => state.roles);
  const store = useTeamStore();
  const [filters, setFilters] = useState({ role: ALL, status: "current" });
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return members.filter(
      (member) =>
        (filters.status === "current" ? member.status !== "Removed" : member.status === filters.status) &&
        (filters.role === ALL || member.role === filters.role || member.customRole === filters.role) &&
        (!term || `${member.name} ${member.email}`.toLowerCase().includes(term)),
    );
  }, [members, filters, query]);
  const current = members.filter((member) => member.status !== "Removed");
  const onlyYou = current.length === 1 && current[0].id === userId;
  const activeAdmins = members.filter((member) => member.role === "Admin" && member.status === "Active");

  // Why an access change can't be made, if it can't.
  function blocked(type, member) {
    if (member.id === userId && ["disable", "remove"].includes(type)) return "You can't do this to your own account.";
    if (["disable", "remove"].includes(type) && member.role === "Admin" && activeAdmins.length === 1)
      return "Your company needs at least one active Admin. Make someone else an Admin first.";
    return "";
  }

  function confirm() {
    const { type, member } = dialog;
    if (type === "sessions") store.revokeSessions(member.id, userId);
    if (type === "disable") store.setStatus(member.id, "Disabled", userId);
    if (type === "enable") store.setStatus(member.id, "Active", userId);
    if (type === "remove") store.removeMember(member.id, userId);
    const done = {
      sessions: "was signed out everywhere",
      disable: "was disabled",
      enable: "can sign in again",
      remove: "was removed. Their history stays in the audit records",
    };
    setNotice(`${member.name} ${done[type]}.`);
    setDialog(null);
  }

  const roleFilter = [
    { value: ALL, label: "All" },
    ...Object.keys(DEFAULT_ROLES).map((role) => ({ value: role, label: role })),
    ...roles.map((role) => ({ value: role.id, label: role.name })),
  ];

  return (
    <div className="flex flex-col gap-5">
      {notice && <Alert tone="success">{notice}</Alert>}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <Users className="size-5 text-muted" aria-hidden="true" />
            Team members
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          {canManageTeam && (
            <Button size="sm" onClick={() => setDialog({ type: "invite" })}>
              <UserPlus className="size-4" aria-hidden="true" />
              Invite
            </Button>
          )}
        </header>
        {!onlyYou && (
          <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
            <SelectBase
              aria-label="Role"
              size="sm"
              prefix="Role"
              options={roleFilter}
              value={filters.role}
              onChange={(role) => setFilters((value) => ({ ...value, role }))}
              className="w-fit"
              menuClassName="w-56"
            />
            <SelectBase
              aria-label="Status"
              size="sm"
              prefix="Status"
              options={STATUS_OPTIONS}
              value={filters.status}
              onChange={(status) => setFilters((value) => ({ ...value, status }))}
              className="w-fit"
              menuClassName="w-56"
            />
            <label className="relative w-full sm:ml-auto sm:w-60">
              <span className="sr-only">Search team</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name or email"
                className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
              />
            </label>
          </div>
        )}

        {loading ? (
          <ListLoading label="Loading team members" />
        ) : failed ? (
          <ListError what="team members" onRetry={retry} />
        ) : onlyYou ? (
          <div className="p-5">
            <EmptyView
              icon={Users}
              title="It's just you so far"
              text="Invite the people who review, build or pay for verifications. Each gets a role and only the workspaces you choose."
              action={
                canManageTeam && (
                  <Button size="sm" onClick={() => setDialog({ type: "invite" })}>
                    Invite your first team member
                  </Button>
                )
              }
            />
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Users className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">Nobody matches these filters</p>
            <p className="max-w-sm text-sm text-muted">Try another role or status, or clear the search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[860px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Person
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Role
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">
                    Workspaces
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Status
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Last active
                  </Th>
                  <Th scope="col" className="py-3 pr-5 pl-3">
                    <span className="sr-only">Actions</span>
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((member) => {
                  const removed = member.status === "Removed";
                  return (
                    <Tr
                      key={member.id}
                      onClick={() => setDialog({ type: "manage", member })}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <Td className="py-3 pr-3 pl-5">
                        <button
                          type="button"
                          className="text-left focus-visible:outline-2 focus-visible:outline-brand-fg"
                          aria-label={`Manage ${member.name}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setDialog({ type: "manage", member });
                          }}
                        >
                          <Person
                            name={member.name}
                            email={member.email}
                            you={member.id === userId}
                            muted={member.status !== "Active"}
                          />
                        </button>
                      </Td>
                      <Td className="px-3 py-3 whitespace-nowrap text-ink">
                        {roleLabel(member, roles)}
                        {member.customRole && (
                          <span className="block text-xs text-muted">Custom, from {member.role}</span>
                        )}
                      </Td>
                      <Td className="hidden px-3 py-3 lg:table-cell">
                        {removed ? (
                          <span className="text-muted">—</span>
                        ) : member.role === "Admin" ? (
                          <span className="text-ink-soft">All workspaces</span>
                        ) : (
                          <WorkspaceChips ids={member.workspaces} />
                        )}
                      </Td>
                      <Td className="hidden px-3 py-3 md:table-cell">
                        <MemberStatus status={member.status} />
                      </Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {timeAgo(member.lastActiveAt, now)}
                      </Td>
                      <Td className="py-3 pr-5 pl-3 text-right">
                        {canManageTeam && !removed && member.id !== userId && (
                          <ActionMenu
                            label={`Actions for ${member.name}`}
                            items={[
                              { label: "Manage", onSelect: () => setDialog({ type: "manage", member }) },
                              {
                                label: "End all sessions",
                                onSelect: () => setDialog({ type: "sessions", member }),
                                hidden: !member.sessions,
                              },
                              {
                                label: member.status === "Disabled" ? "Turn access back on" : "Disable",
                                onSelect: () =>
                                  setDialog({ type: member.status === "Disabled" ? "enable" : "disable", member }),
                              },
                              {
                                label: "Remove from team",
                                danger: true,
                                onSelect: () => setDialog({ type: "remove", member }),
                              },
                            ]}
                          />
                        )}
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
        )}
      </section>

      <AnimatePresence>
        {dialog?.type === "invite" && (
          <InviteModal
            onClose={() => setDialog(null)}
            onSent={(email) => {
              setNotice(`Invitation sent to ${email}. It's listed under Invitations until they accept.`);
              setDialog(null);
            }}
          />
        )}
        {dialog?.type === "manage" && (
          <MemberModal
            member={members.find((member) => member.id === dialog.member.id)}
            onClose={() => setDialog(null)}
            onAction={(type, member) => setDialog({ type, member })}
            onDone={(text) => {
              setNotice(text);
              setDialog(null);
            }}
          />
        )}
        {["sessions", "disable", "enable", "remove"].includes(dialog?.type) && (
          <ConfirmMemberModal
            type={dialog.type}
            member={dialog.member}
            blocked={blocked(dialog.type, dialog.member)}
            onClose={() => setDialog(null)}
            onConfirm={confirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

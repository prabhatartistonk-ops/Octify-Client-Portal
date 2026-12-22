import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useWalletStore } from "../../billing/stores/useWalletStore";
import { DEMO_APPROVALS, DEMO_INVITES, DEMO_MEMBERS, DEMO_ROLES, DEMO_TEAM_ACTIVITY } from "../data/teamDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const DAY = 24 * 60 * 60 * 1000;
const now = () => new Date().toISOString();
const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
const addLog = (state, area, actor, text) => [{ id: newId("ta"), at: now(), area, actor, text }, ...state.activity];
const nameOf = (state, id) => state.members.find((member) => member.id === id)?.name ?? "a team member";

/*
  Team members, invitations, custom roles and the maker-checker queue changed in this browser during the
  UI phase. Every change is written to the team activity (13.4). Other modules add their own entries with log().
*/
export const useTeamStore = create(
  persist(
    (set, get) => ({
      members: DEMO_MEMBERS,
      invites: DEMO_INVITES,
      roles: DEMO_ROLES,
      approvals: DEMO_APPROVALS,
      activity: DEMO_TEAM_ACTIVITY,

      log: (area, actor, text) => set((state) => ({ activity: addLog(state, area, actor, text) })),

      invite: ({ email, role, customRole, workspaces, days }, by) =>
        set((state) => ({
          invites: [
            {
              id: newId("inv"),
              email: email.trim().toLowerCase(),
              role,
              customRole,
              workspaces,
              days,
              status: "Pending",
              sentAt: now(),
              expiresAt: new Date(Date.now() + Number(days) * DAY).toISOString(),
              invitedBy: by,
            },
            ...state.invites,
          ],
          activity: addLog(state, "team", by, `Invited ${email.trim().toLowerCase()} as ${role}`),
        })),
      resendInvite: (id, by) =>
        set((state) => {
          const invite = state.invites.find((item) => item.id === id);
          return {
            invites: state.invites.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: "Pending",
                    sentAt: now(),
                    expiresAt: new Date(Date.now() + Number(item.days ?? 7) * DAY).toISOString(),
                  }
                : item,
            ),
            activity: addLog(state, "team", by, `Sent the invitation to ${invite.email} again`),
          };
        }),
      cancelInvite: (id, by) =>
        set((state) => {
          const invite = state.invites.find((item) => item.id === id);
          return {
            invites: state.invites.map((item) =>
              item.id === id ? { ...item, status: "Cancelled", cancelledAt: now() } : item,
            ),
            activity: addLog(state, "team", by, `Cancelled the invitation to ${invite.email}`),
          };
        }),

      changeRole: (memberId, role, customRole, by, roleLabel) =>
        set((state) => ({
          members: state.members.map((member) => (member.id === memberId ? { ...member, role, customRole } : member)),
          activity: addLog(state, "team", by, `Changed ${nameOf(state, memberId)}'s role to ${roleLabel ?? role}`),
        })),
      setWorkspaces: (memberId, workspaces, by) =>
        set((state) => ({
          members: state.members.map((member) => (member.id === memberId ? { ...member, workspaces } : member)),
          activity: addLog(state, "team", by, `Changed the workspaces ${nameOf(state, memberId)} can reach`),
        })),
      // A disabled user loses access straight away, so their sessions end too.
      setStatus: (memberId, status, by) =>
        set((state) => ({
          members: state.members.map((member) =>
            member.id === memberId
              ? {
                  ...member,
                  status,
                  sessions: status === "Disabled" ? 0 : member.sessions,
                  disabledAt: status === "Disabled" ? now() : null,
                  disabledBy: status === "Disabled" ? by : null,
                }
              : member,
          ),
          activity: addLog(
            state,
            "team",
            by,
            `${status === "Disabled" ? "Disabled" : "Turned access back on for"} ${nameOf(state, memberId)}`,
          ),
        })),
      // Removed people stay on the list as Removed, so audit records can still name them (PR-039).
      removeMember: (memberId, by) =>
        set((state) => ({
          members: state.members.map((member) =>
            member.id === memberId
              ? { ...member, status: "Removed", sessions: 0, workspaces: [], removedAt: now(), removedBy: by }
              : member,
          ),
          activity: addLog(state, "team", by, `Removed ${nameOf(state, memberId)} from the team`),
        })),
      revokeSessions: (memberId, by) =>
        set((state) => ({
          members: state.members.map((member) => (member.id === memberId ? { ...member, sessions: 0 } : member)),
          activity: addLog(state, "team", by, `Ended all active sessions for ${nameOf(state, memberId)}`),
        })),

      saveRole: (role, by) =>
        set((state) => {
          const exists = state.roles.some((item) => item.id === role.id);
          return {
            roles: exists
              ? state.roles.map((item) => (item.id === role.id ? { ...item, ...role } : item))
              : [{ ...role, id: newId("role"), createdBy: by, createdAt: now() }, ...state.roles],
            activity: addLog(state, "roles", by, `${exists ? "Changed" : "Created"} the custom role ${role.name}`),
          };
        }),
      deleteRole: (id, by) =>
        set((state) => ({
          roles: state.roles.filter((item) => item.id !== id),
          activity: addLog(
            state,
            "roles",
            by,
            `Deleted the custom role ${state.roles.find((item) => item.id === id)?.name}`,
          ),
        })),

      requestApproval: ({ type, summary, detail = "", payload = null }, by) =>
        set((state) => ({
          approvals: [
            {
              id: newId("apr"),
              type,
              summary,
              detail,
              payload,
              requestedBy: by,
              requestedAt: now(),
              status: "Waiting",
            },
            ...state.approvals,
          ],
          activity: addLog(
            state,
            "approvals",
            by,
            `Asked for approval: ${summary.charAt(0).toLowerCase()}${summary.slice(1)}`,
          ),
        })),
      // The checker's decision. An approved request is carried out at once.
      decide: (id, approved, by, reason = "") => {
        const request = get().approvals.find((item) => item.id === id);
        if (!request || request.status !== "Waiting" || request.requestedBy === by) return;
        set((state) => ({
          approvals: state.approvals.map((item) =>
            item.id === id
              ? { ...item, status: approved ? "Approved" : "Rejected", decidedBy: by, decidedAt: now(), reason }
              : item,
          ),
          activity: addLog(
            state,
            "approvals",
            by,
            `${approved ? "Approved" : "Rejected"}: ${request.summary.charAt(0).toLowerCase()}${request.summary.slice(1)}`,
          ),
        }));
        if (!approved || !request.payload) return;
        if (request.type === "permission")
          set((state) => ({
            members: state.members.map((member) =>
              member.id === request.payload.memberId
                ? { ...member, role: request.payload.role, customRole: request.payload.customRole }
                : member,
            ),
          }));
        if (request.type === "financial") {
          const wallet = useWalletStore.getState();
          wallet.saveSettings({
            spendingLimit: { ...wallet.settings.spendingLimit, monthly: request.payload.monthly },
          });
        }
      },
    }),
    { name: "octify-team", version: 1 },
  ),
);

syncAcrossTabs(useTeamStore);

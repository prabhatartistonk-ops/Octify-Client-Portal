import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { useOrgWorkspaces } from "../stores/useOrgWorkspaces";

/*
  Which workspaces the signed-in person reaches (PR-031). Admins reach and manage all of them; everyone else
  sees only the workspaces they are assigned to, and can't change them.
*/
export function useWorkspaceAccess() {
  const user = useAuthStore((state) => state.user);
  const workspaces = useOrgWorkspaces((state) => state.workspaces);
  const member = useTeamStore((state) => state.members.find((item) => item.id === user?.id));
  const isAdmin = user?.role === "Admin";
  const assigned = member?.workspaces ?? [];
  return {
    userId: user?.id,
    isAdmin,
    workspaces: isAdmin ? workspaces : workspaces.filter((item) => assigned.includes(item.id)),
  };
}

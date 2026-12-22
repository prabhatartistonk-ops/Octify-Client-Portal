import { useAuthStore } from "../../auth/stores/useAuthStore";
import { DEFAULT_ROLES } from "../data/teamConfig";

/*
  The signed-in person's access in this module. In the UI phase the role comes from the sign-in, so testers can
  switch roles; the server decides permissions in the final product.
*/
export function useTeamContext() {
  const user = useAuthStore((state) => state.user);
  const permissions = DEFAULT_ROLES[user?.role]?.permissions ?? [];
  return {
    userId: user?.id,
    role: user?.role,
    permissions,
    can: (key) => permissions.includes(key),
    canManageTeam: permissions.includes("manageTeam"),
  };
}

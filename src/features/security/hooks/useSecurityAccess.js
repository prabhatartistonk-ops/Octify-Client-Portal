import { useAuthStore } from "../../auth/stores/useAuthStore";
import { AUDIT_ROLES } from "../data/securityConfig";

// Admins change company security; Managers can view it and the audit log (PR-400). PROPOSAL.
export function useSecurityAccess() {
  const user = useAuthStore((state) => state.user);
  return { userId: user?.id, canManage: user?.role === "Admin", canAudit: AUDIT_ROLES.includes(user?.role) };
}

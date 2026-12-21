import { useAuthStore } from "../../auth/stores/useAuthStore";
import { STATUSES } from "../data/onboardingConfig";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { canManageOnboarding } from "../utils/onboardingRules";

// Whether this user can change the application now, and why not if they can't.
export function useApplicationAccess() {
  const role = useAuthStore((state) => state.user?.role);
  const status = useOnboardingStore((state) => state.status);
  const canManage = canManageOnboarding(role);
  const editable = Boolean(STATUSES[status]?.editable);
  let reason = "";
  if (!canManage) reason = "Only an Admin or Manager can change the production application.";
  else if (status === "Registration Pending") reason = "Verify your email and phone number first.";
  else if (!editable) reason = `The application can't be changed while the status is ${status}.`;
  return { role, status, canManage, readOnly: !canManage || !editable, reason };
}

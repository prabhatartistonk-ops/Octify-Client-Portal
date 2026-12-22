import { useAuthStore } from "../../auth/stores/useAuthStore";
import { getBillingAccess } from "../utils/access";

export function useBillingContext() {
  const role = useAuthStore((state) => state.user?.role);
  return { role, ...getBillingAccess(role) };
}

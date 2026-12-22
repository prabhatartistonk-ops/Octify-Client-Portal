import { useAuthStore } from "../../auth/stores/useAuthStore";
import { getReportAccess } from "../utils/access";

export function useReportContext() {
  const role = useAuthStore((state) => state.user?.role);
  return { role, ...getReportAccess(role) };
}

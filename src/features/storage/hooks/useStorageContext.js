import { useAuthStore } from "../../auth/stores/useAuthStore";
import { getStorageAccess } from "../utils/access";

export function useStorageContext() {
  const user = useAuthStore((state) => state.user);
  return { userId: user?.id, role: user?.role, ...getStorageAccess(user?.role) };
}

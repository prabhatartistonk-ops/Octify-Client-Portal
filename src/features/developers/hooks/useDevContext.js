import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useOnboardingStatus } from "../../onboarding/stores/useOnboardingStore";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { getDevAccess } from "../utils/dev";

// The environment and workspace picked in the top bar, and what the user may change here.
export function useDevContext() {
  const role = useAuthStore((state) => state.user?.role);
  const selected = useWorkspaceStore((state) => state.environment);
  const workspace = useWorkspaceStore((state) => state.workspaceId);
  const productionReady = useOnboardingStatus() === "Production Active";
  return {
    environment: productionReady ? selected : "sandbox",
    productionReady,
    workspace,
    ...getDevAccess(role),
  };
}

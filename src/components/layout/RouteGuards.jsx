import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { canAccess } from "../../lib/permissions";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { EmptyView } from "../ui/StatusViews";

export function RequireAuth() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function RequireGuest() {
  const user = useAuthStore((state) => state.user);
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

// A closed account keeps only data export, support and its own notices (PR-028).
const OPEN_WHEN_CLOSED = ["security", "support", "notifications", "settings"];

export function RequireModule({ moduleKey, children }) {
  const role = useAuthStore((state) => state.user?.role);
  const status = useOnboardingStatus();
  if (status === "Closed" && !OPEN_WHEN_CLOSED.includes(moduleKey)) return <Navigate to="/security/account" replace />;
  if (!canAccess(role, moduleKey)) {
    return (
      <EmptyView
        icon={ShieldAlert}
        title="You don't have access to this page"
        text={`Your role (${role}) can't open this section. Ask your company admin if you need access.`}
      />
    );
  }
  return children;
}

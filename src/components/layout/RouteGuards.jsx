import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { canAccess } from "../../lib/permissions";
import { useAuthStore } from "../../features/auth/stores/useAuthStore";
import { EmptyView } from "../ui/StatusViews";

// Sends signed-out users to the sign-in page.
export function RequireAuth() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// Sends signed-in users away from sign-in and sign-up screens.
export function RequireGuest() {
  const user = useAuthStore((state) => state.user);
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

// Shows a permission message when the role cannot open this module.
export function RequireModule({ moduleKey, children }) {
  const role = useAuthStore((state) => state.user?.role);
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

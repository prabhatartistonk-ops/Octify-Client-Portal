import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { getFraudAccess } from "../utils/fraud";
import ActivityPage from "./ActivityPage";
import FraudRulesPage from "./FraudRulesPage";
import ListPage from "./ListPage";
import RiskSettingsPage from "./RiskSettingsPage";

// Fraud & Risk, screen guide 9.1 to 9.4. Each page is also listed under the menu item in the sidebar.
export default function FraudPage() {
  const role = useAuthStore((state) => state.user?.role);
  const { canEdit } = getFraudAccess(role);
  return (
    <>
      <PageHeader
        title="Fraud & Risk"
        description="Your fraud rules, blocked and allowed details, and risk levels. They apply to every workflow in addition to the platform's own checks."
      />
      {!canEdit && (
        <div className="mb-5">
          <Alert tone="info">You can view fraud and risk settings. Only admins and managers can change them.</Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="rules" replace />} />
        <Route path="rules" element={<FraudRulesPage canEdit={canEdit} />} />
        <Route path="blocklist" element={<ListPage key="block" list="block" canEdit={canEdit} />} />
        <Route path="allowlist" element={<ListPage key="allow" list="allow" canEdit={canEdit} />} />
        <Route path="risk" element={<RiskSettingsPage canEdit={canEdit} />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="*" element={<Navigate to="rules" replace />} />
      </Routes>
    </>
  );
}

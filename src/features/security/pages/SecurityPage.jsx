import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useSecurityAccess } from "../hooks/useSecurityAccess";
import AccountPage from "./AccountPage";
import AuditLogPage from "./AuditLogPage";
import OverviewPage from "./OverviewPage";
import PrivacyPage from "./PrivacyPage";

// Security & Compliance, screen guide 14.1 to 14.3 (PR-373 to PR-402, PR-016, PR-017, PR-019).
export default function SecurityPage() {
  const { canManage } = useSecurityAccess();
  return (
    <>
      <PageHeader
        title="Security & Compliance"
        description="How your data is protected, your company's sign-in rules, privacy and compliance records, the audit log, and your company's data and account."
      />
      {!canManage && (
        <div className="mb-5">
          <Alert tone="info">You can view security settings. Only Admins can change them.</Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="audit" element={<AuditLogPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="overview" replace />} />
      </Routes>
    </>
  );
}

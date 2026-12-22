import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useStorageContext } from "../hooks/useStorageContext";
import ConnectionPage from "./ConnectionPage";
import HealthPage from "./HealthPage";
import LogsPage from "./LogsPage";
import MigrationPage from "./MigrationPage";
import OverviewPage from "./OverviewPage";
import RequestsPage from "./RequestsPage";
import RetentionPage from "./RetentionPage";

// Storage and data retention, screen guide section 11 (PR-265 to PR-286, PR-442).
export default function StoragePage() {
  const { canManage } = useStorageContext();
  return (
    <>
      <PageHeader
        title="Storage"
        description="Where verification files are kept, how healthy that storage is, how long data stays and requests to delete, copy, fix or export it."
      />
      {!canManage && (
        <div className="mb-5">
          <Alert tone="info">You can view storage settings. Only Admins and Managers can change them.</Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="connection" element={<ConnectionPage />} />
        <Route path="health" element={<HealthPage />} />
        <Route path="migration" element={<MigrationPage />} />
        <Route path="logs" element={<LogsPage />} />
        <Route path="retention" element={<RetentionPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="*" element={<Navigate to="overview" replace />} />
      </Routes>
    </>
  );
}

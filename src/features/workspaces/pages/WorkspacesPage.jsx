import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useWorkspaceAccess } from "../hooks/useWorkspaceAccess";
import CombinedReportPage from "./CombinedReportPage";
import OverviewPage from "./OverviewPage";
import WorkspaceDetailPage from "./WorkspaceDetailPage";
import WorkspaceListPage from "./WorkspaceListPage";
 
export default function WorkspacesPage() {
  const { isAdmin } = useWorkspaceAccess();
  return (
    <>
      <PageHeader
        title={isAdmin ? "Organisation & workspaces" : "Workspaces"}
        description={
          isAdmin
            ? "Your company account, its workspaces, and reporting across all of them."
            : "The workspaces you've been given access to."
        }
      />
      {!isAdmin && (
        <div className="mb-5">
          <Alert tone="info">Only Admins can create workspaces or change their settings.</Alert>
        </div>
      )}
      <Routes> 
        <Route index element={<Navigate to={isAdmin ? "overview" : "list"} replace />} />
        <Route path="overview" element={isAdmin ? <OverviewPage /> : <Navigate to="../list" replace />} />
        <Route path="list" element={<WorkspaceListPage />} />
        <Route path="report" element={isAdmin ? <CombinedReportPage /> : <Navigate to="../list" replace />} />
        <Route path=":workspaceId" element={<WorkspaceDetailPage />} />
      </Routes>
    </>
  );
}

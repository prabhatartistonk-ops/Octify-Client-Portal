import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useTeamContext } from "../hooks/useTeamContext";
import ActivityPage from "./ActivityPage";
import ApprovalsPage from "./ApprovalsPage";
import InvitationsPage from "./InvitationsPage";
import MembersPage from "./MembersPage";
import RolesPage from "./RolesPage";

// Team Management, screen guide 13.4 to 13.6 (PR-035 to PR-040).
export default function TeamPage() {
  const { canManageTeam } = useTeamContext();
  return (
    <>
      <PageHeader
        title="Team Management"
        description="Who is in your team, what each role can do, and sensitive changes waiting for a second person."
      />
      {!canManageTeam && (
        <div className="mb-5">
          <Alert tone="info">You can view the team. Only Admins can invite people or change access.</Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="members" replace />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="invitations" element={<InvitationsPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="*" element={<Navigate to="members" replace />} />
      </Routes>
    </>
  );
}

import { Navigate, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import BusinessCasePage from "../../business/pages/BusinessCasePage";
import BusinessListPage from "../../business/pages/BusinessListPage";
import BusinessReportPage from "../../business/pages/BusinessReportPage";
import LinksPage from "./LinksPage";
import VerificationDetailPage from "./VerificationDetailPage";
import VerificationReportPage from "./VerificationReportPage";
import VerificationsListPage from "./VerificationsListPage";

// Old addresses from before the menu was split into users and businesses.
function NewSessionRedirect() {
  const [params] = useSearchParams();
  const reverify = params.get("reverify");
  return <Navigate to={`/verifications/users?new=1${reverify ? `&reverify=${reverify}` : ""}`} replace />;
}

function SessionRedirect({ report = false }) {
  const { id } = useParams();
  return <Navigate to={`/verifications/users/${id}${report ? "/report" : ""}`} replace />;
}

/*
  Verifications: User verifications (KYC, screen guide section 5, PR-061 to PR-070, PR-198 to PR-203)
  and Business verifications (KYB, PR-451, PR-452).
*/
export default function VerificationsPage() {
  return (
    <Routes>
      <Route index element={<Navigate to="users" replace />} />
      <Route path="users" element={<VerificationsListPage />} />
      <Route path="users/links" element={<LinksPage />} />
      <Route path="users/:id" element={<VerificationDetailPage />} />
      <Route path="users/:id/report" element={<VerificationReportPage />} />
      <Route path="business" element={<BusinessListPage />} />
      <Route path="business/:caseId" element={<BusinessCasePage />} />
      <Route path="business/:caseId/report" element={<BusinessReportPage />} />
      <Route path="new" element={<NewSessionRedirect />} />
      <Route path="links" element={<Navigate to="/verifications/users/links" replace />} />
      <Route path=":id" element={<SessionRedirect />} />
      <Route path=":id/report" element={<SessionRedirect report />} />
    </Routes>
  );
}

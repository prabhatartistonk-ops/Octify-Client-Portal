import { Navigate, Route, Routes } from "react-router-dom";
import BusinessCasePage from "../../business/pages/BusinessCasePage";
import BusinessListPage from "../../business/pages/BusinessListPage";
import BusinessReportPage from "../../business/pages/BusinessReportPage";
import LinksPage from "./LinksPage";
import VerificationDetailPage from "./VerificationDetailPage";
import VerificationReportPage from "./VerificationReportPage";
import VerificationsListPage from "./VerificationsListPage";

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
    </Routes>
  );
}

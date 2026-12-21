import { Route, Routes } from "react-router-dom";
import BusinessCasePage from "../../business/pages/BusinessCasePage";
import BusinessReportPage from "../../business/pages/BusinessReportPage";
import BusinessReviewsPage from "./BusinessReviewsPage";
import PerformancePage from "./PerformancePage";
import ReviewQueuePage from "./ReviewQueuePage";
import ReviewScreenPage from "./ReviewScreenPage";

// Manual Review and Business Verification (KYB), screen guide section 6 (PR-204 to PR-217, PR-451, PR-452).
export default function ReviewPage() {
  return (
    <Routes>
      <Route index element={<ReviewQueuePage />} />
      <Route path="kyb" element={<BusinessReviewsPage />} />
      <Route path="kyb/:caseId" element={<BusinessCasePage basePath="/review/kyb" backLabel="Business reviews" />} />
      <Route path="kyb/:caseId/report" element={<BusinessReportPage basePath="/review/kyb" />} />
      <Route path="performance" element={<PerformancePage />} />
      <Route path=":id" element={<ReviewScreenPage />} />
    </Routes>
  );
}

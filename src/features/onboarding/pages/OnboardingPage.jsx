import { Navigate, Route, Routes } from "react-router-dom";
import AgreementsPage from "./AgreementsPage";
import BusinessVerificationPage from "./BusinessVerificationPage";
import CompanyInfoPage from "./CompanyInfoPage";
import OnboardingOverviewPage from "./OnboardingOverviewPage";
import ReviewSubmitPage from "./ReviewSubmitPage";

// Company onboarding (screen guide section 3, PR-021 to PR-028).
export default function OnboardingPage() {
  return (
    <Routes>
      <Route index element={<OnboardingOverviewPage />} />
      <Route path="company" element={<CompanyInfoPage />} />
      <Route path="business" element={<BusinessVerificationPage />} />
      <Route path="agreements" element={<AgreementsPage />} />
      <Route path="review" element={<ReviewSubmitPage />} />
      <Route path="*" element={<Navigate to="/onboarding" replace />} />
    </Routes>
  );
}

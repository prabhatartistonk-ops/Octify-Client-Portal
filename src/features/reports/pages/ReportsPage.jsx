import { Navigate, Route, Routes } from "react-router-dom";
import { PageHeader } from "../../../components/ui/PageHeader";
import { LockedReport } from "../components/ReportShell";
import { useReportContext } from "../hooks/useReportContext";
import CountryReport from "./CountryReport";
import FinancialReport from "./FinancialReport";
import FraudReport from "./FraudReport";
import JourneyReport from "./JourneyReport";
import VerificationReport from "./VerificationReport";

// Reports and analytics, screen guide 12.7 (PR-323 to PR-330).
export default function ReportsPage() {
  const { financial, operational, canExport } = useReportContext();
  const home = operational ? "verification" : "financial";
  const guard = (allowed, element) => (allowed ? element : <LockedReport />);
  return (
    <>
      <PageHeader
        title="Reports"
        description="Verification, journey, country, fraud and spending reports. Filters stay the same when you switch reports."
      />
      <Routes>
        <Route index element={<Navigate to={home} replace />} />
        <Route path="verification" element={guard(operational, <VerificationReport canExport={canExport} />)} />
        <Route path="journey" element={guard(operational, <JourneyReport canExport={canExport} />)} />
        <Route path="countries" element={guard(operational, <CountryReport canExport={canExport} />)} />
        <Route path="fraud" element={guard(operational, <FraudReport canExport={canExport} />)} />
        <Route path="financial" element={guard(financial, <FinancialReport canExport={canExport} />)} />
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    </>
  );
}

import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Reports screens (screen guide section 13).
export default function ReportsPage() {
  return (
    <ModulePlaceholder
      title="Reports"
      description="Verification, journey, country, risk and financial analytics."
      guideSection="13"
      prd="PR-323 to PR-330"
      screens={[
        "Verification reports",
        "Customer journey",
        "Country and document",
        "Fraud and risk",
        "Financial",
        "Reviewer performance",
        "Organisation view",
      ]}
    />
  );
}

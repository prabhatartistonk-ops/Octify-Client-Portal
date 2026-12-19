import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Workflows & Video KYC screens (screen guide section 8, 9).
export default function WorkflowsPage() {
  return (
    <ModulePlaceholder
      title="Workflows & Video KYC"
      description="Build verification workflows without code and manage Video KYC bookings."
      guideSection="8, 9"
      prd="PR-046 to PR-060, PR-453 to PR-456"
      screens={[
        "Workflow list",
        "Workflow builder",
        "Step settings",
        "Questionnaire builder",
        "Rules and thresholds",
        "Retries and session settings",
        "Preview",
        "Sandbox test",
        "Publish and versions",
        "Video KYC settings",
        "Video KYC bookings",
      ]}
    />
  );
}

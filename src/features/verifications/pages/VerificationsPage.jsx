import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Verifications screens (screen guide section 5).
export default function VerificationsPage() {
  return (
    <ModulePlaceholder
      title="Verifications"
      description="Create sessions and links, and see every verification record."
      guideSection="5"
      prd="PR-061 to PR-070, PR-198 to PR-203"
      screens={[
        "Verifications list",
        "Create session",
        "Verification links",
        "Verification details",
        "Session status and timeline",
        "Cancel session",
        "Re-verify customer",
        "Verification report",
        "Export",
      ]}
    />
  );
}

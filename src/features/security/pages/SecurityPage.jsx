import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Security & Compliance screens (screen guide section 18).
export default function SecurityPage() {
  return (
    <ModulePlaceholder
      title="Security & Compliance"
      description="Company security settings, consent records and audit logs."
      guideSection="18"
      prd="PR-016 to PR-019, PR-373 to PR-402"
      screens={[
        "Security settings",
        "Consent records",
        "Audit logs",
        "Compliance reports",
        "Data residency",
        "Encryption keys",
      ]}
    />
  );
}

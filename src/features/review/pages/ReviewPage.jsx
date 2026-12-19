import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Manual Review & KYB screens (screen guide section 6, 7).
export default function ReviewPage() {
  return (
    <ModulePlaceholder
      title="Manual Review & KYB"
      description="Review flagged verifications and business verification cases."
      guideSection="6, 7"
      prd="PR-204 to PR-217, PR-451, PR-452"
      screens={[
        "Review queue",
        "Review assignment",
        "Review screen",
        "Decision and resubmission dialogs",
        "Escalation",
        "Review history",
        "Reviewer performance",
        "KYB case list",
        "KYB case detail and ownership",
      ]}
    />
  );
}

import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Onboarding screens (screen guide section 3).
export default function OnboardingPage() {
  return (
    <ModulePlaceholder
      title="Onboarding"
      description="Complete business verification to unlock Production."
      guideSection="3"
      prd="PR-021 to PR-028"
      screens={[
        "Onboarding tracker",
        "Company information",
        "Business documents",
        "Agreements and plan",
        "Request production access",
        "Status screens",
      ]}
    />
  );
}

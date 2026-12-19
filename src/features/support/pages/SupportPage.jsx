import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Support screens (screen guide section 19.3, 19.4).
export default function SupportPage() {
  return (
    <ModulePlaceholder
      title="Support"
      description="Raise tickets and find help articles."
      guideSection="19.3, 19.4"
      prd="PR-337 to PR-344"
      screens={["Ticket list", "Create ticket", "Ticket detail", "Help centre"]}
    />
  );
}

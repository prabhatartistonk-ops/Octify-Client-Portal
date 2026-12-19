import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

export default function TeamPage() {
  return (
    <ModulePlaceholder
      title="Team Management"
      description="Invite staff, assign roles and approve sensitive actions."
      guideSection="15"
      prd="PR-035 to PR-040"
      screens={["Members list", "Invite member", "Default roles", "Custom roles", "Maker-checker approvals"]}
    />
  );
}

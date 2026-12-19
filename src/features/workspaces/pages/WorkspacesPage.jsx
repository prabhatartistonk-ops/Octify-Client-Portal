import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Workspaces screens (screen guide section 16).
export default function WorkspacesPage() {
  return (
    <ModulePlaceholder
      title="Workspaces"
      description="Separate products or departments into workspaces."
      guideSection="16"
      prd="PR-029 to PR-034"
      screens={["Workspace list", "Workspace settings", "Organisation overview"]}
    />
  );
}

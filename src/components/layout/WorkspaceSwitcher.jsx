import { Layers } from "lucide-react";
import { DEMO_WORKSPACES } from "../../lib/demoData";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";
import { SelectBase } from "../ui/Select";

const WORKSPACE_OPTIONS = DEMO_WORKSPACES.map((workspace) => ({ value: workspace.id, label: workspace.name }));

// Lists only workspaces the user can access (PR-031). Demo list for now.
export function WorkspaceSwitcher({ className = "w-52" }) {
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
  return (
    <SelectBase
      aria-label="Workspace"
      size="sm"
      startIcon={<Layers className="size-4" />}
      options={WORKSPACE_OPTIONS}
      value={workspaceId}
      onChange={setWorkspace}
      className={className}
      menuClassName="w-64 max-w-[calc(100vw-1.5rem)]"
    />
  );
}

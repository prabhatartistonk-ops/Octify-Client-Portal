import { Layers } from "lucide-react";
import { useWorkspaceAccess } from "../../features/workspaces/hooks/useWorkspaceAccess";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";
import { SelectBase } from "../ui/Select";

// Active workspaces the signed-in person can reach (PR-031). Inactive and archived ones aren't offered.
export function WorkspaceSwitcher({ className = "w-52" }) {
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const setWorkspace = useWorkspaceStore((state) => state.setWorkspace);
  const { workspaces } = useWorkspaceAccess();
  const options = workspaces
    .filter((item) => item.status === "Active")
    .map((item) => ({ value: item.id, label: item.name }));
  const value = options.some((option) => option.value === workspaceId) ? workspaceId : options[0]?.value;
  return (
    <SelectBase
      aria-label="Workspace"
      size="sm"
      startIcon={<Layers className="size-4" />}
      options={options}
      value={value}
      onChange={setWorkspace}
      placeholder="No workspace"
      className={className}
      menuClassName="w-64 max-w-[calc(100vw-1.5rem)]"
    />
  );
}

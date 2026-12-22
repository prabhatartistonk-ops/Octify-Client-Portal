import { Badge } from "../../../components/ui/Badge";
import { Checkbox } from "../../../components/ui/Checkbox";
import { cn } from "../../../lib/utils";
import { activeWorkspaces, useOrgWorkspaces } from "../../workspaces/stores/useOrgWorkspaces";
import { MEMBER_STATUSES } from "../data/teamConfig";
import { initials } from "../utils/team";

const AVATAR_TONES = [
  "bg-brand-soft text-brand-fg",
  "bg-success-soft text-success",
  "bg-info-soft text-info",
  "bg-warning-soft text-warning",
];

export function Avatar({ name, className }) {
  const tone = AVATAR_TONES[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span
      aria-hidden="true"
      className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold", tone, className)}
    >
      {initials(name)}
    </span>
  );
}

export function Person({ name, email, you, muted }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", muted && "opacity-60")}>
      <Avatar name={name} />
      <div className="min-w-0">
        <p className="flex items-center gap-2 truncate font-medium text-ink">
          {name}
          {you && <Badge tone="brand">You</Badge>}
        </p>
        <p className="truncate text-xs text-muted">{email}</p>
      </div>
    </div>
  );
}

export function MemberStatus({ status }) {
  return (
    <Badge tone={MEMBER_STATUSES[status]} dot>
      {status}
    </Badge>
  );
}

// Workspace names as short chips, or "All workspaces".
export function WorkspaceChips({ ids }) {
  const workspaces = useOrgWorkspaces((state) => state.workspaces);
  const active = activeWorkspaces(workspaces);
  if (!ids.length) return <span className="text-muted">None</span>;
  if (active.length > 1 && active.every((item) => ids.includes(item.id)))
    return <span className="text-ink-soft">All workspaces</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {ids.map((id) => (
        <span key={id} className="rounded-md bg-surface-muted px-2 py-0.5 text-xs whitespace-nowrap text-ink-soft">
          {workspaces.find((item) => item.id === id)?.name ?? id}
        </span>
      ))}
    </span>
  );
}

// Ticks for the active workspaces a person can reach (PR-031). Admins reach every workspace.
export function WorkspacePicker({ value, onChange, error, allForAdmin, disabled }) {
  const workspaces = activeWorkspaces(useOrgWorkspaces((state) => state.workspaces));
  if (allForAdmin)
    return (
      <p className="rounded-xl bg-surface-muted/60 px-3.5 py-3 text-sm text-ink-soft">
        Admins can reach every workspace.
      </p>
    );
  const toggle = (id) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-medium text-ink">Workspaces</legend>
      <p className="text-xs text-muted">They only see records, keys and settings of the workspaces ticked here.</p>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {workspaces.map((item) => (
          <Checkbox
            key={item.id}
            label={item.name}
            checked={value.includes(item.id)}
            onChange={() => toggle(item.id)}
          />
        ))}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </fieldset>
  );
}

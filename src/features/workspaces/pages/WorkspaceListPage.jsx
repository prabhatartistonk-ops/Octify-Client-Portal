import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Layers, Plus, Users, Workflow } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { formatMoney } from "../../../lib/formatters";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { Segmented } from "../../workflows/components/builder/parts";
import { WorkspaceFormModal } from "../components/WorkspaceModals";
import { UsageBar, WorkspaceStatus } from "../components/WorkspaceParts";
import { PLAN_LIMITS } from "../data/workspacesConfig";
import { useWorkspaceAccess } from "../hooks/useWorkspaceAccess";

// 13.2 Workspace list (PR-030, PR-032, PR-034). People who aren't Admins only see the workspaces they're assigned to.
export default function WorkspaceListPage() {
  const navigate = useNavigate();
  const { userId, isAdmin, workspaces } = useWorkspaceAccess();
  const members = useTeamStore((state) => state.members);
  const workflows = useWorkflows();
  const [view, setView] = useState("current");
  const [creating, setCreating] = useState(false);
  const active = workspaces.filter((item) => item.status === "Active").length;
  const atLimit = active >= PLAN_LIMITS.activeWorkspaces;
  const archived = workspaces.filter((item) => item.status === "Archived");
  const rows = view === "archived" ? archived : workspaces.filter((item) => item.status !== "Archived");
  const peopleIn = (id) =>
    members.filter(
      (member) => member.status === "Active" && (member.role === "Admin" || member.workspaces.includes(id)),
    ).length;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{isAdmin ? "Active workspaces" : "Workspaces you can reach"}</p>
          <p className="text-2xl font-semibold tabular-nums">
            {isAdmin ? active : workspaces.length}
            {isAdmin && (
              <span className="text-base font-normal text-muted">
                {" "}
                of {PLAN_LIMITS.activeWorkspaces} on the {PLAN_LIMITS.plan} plan
              </span>
            )}
          </p>
        </div>
        {archived.length > 0 && (
          <Segmented
            label="Show"
            group="ws-view"
            options={[
              { value: "current", label: "Current" },
              { value: "archived", label: `Archived ${archived.length}` },
            ]}
            value={view}
            onChange={setView}
          />
        )}
        {isAdmin && (
          <Button size="sm" disabled={atLimit} onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Create workspace
          </Button>
        )}
      </section>
      {isAdmin && atLimit && (
        <Alert tone="info">
          You're using every active workspace your plan includes. Deactivate one, or{" "}
          <Link to="/billing/pricing" className="font-semibold underline">
            see plans
          </Link>
          .
        </Alert>
      )}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <Layers className="size-6 text-muted" aria-hidden="true" />
          <p className="font-semibold">{isAdmin ? "No workspaces here" : "You haven't been given a workspace yet"}</p>
          <p className="max-w-sm text-sm text-muted">
            {isAdmin
              ? "Create a workspace for each product or team that verifies customers."
              : "Ask an Admin to add you to the workspace you work in."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((item) => {
            const flows = workflows.filter((flow) => flow.workspaceId === item.id && flow.status !== "Archived").length;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/workspaces/${item.id}`)}
                  className="group flex h-full w-full flex-col gap-4 rounded-2xl border border-line bg-surface p-5 text-left transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-card focus-visible:outline-2 focus-visible:outline-brand-fg"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
                      <Layers className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 font-semibold text-ink">
                        <span className="truncate">{item.name}</span>
                        <ChevronRight
                          className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-muted">{item.description || "No description"}</p>
                    </div>
                    <WorkspaceStatus status={item.status} />
                  </div>
                  <div className="flex gap-5 text-sm text-ink-soft">
                    <span className="flex items-center gap-1.5">
                      <Users className="size-4 text-muted" aria-hidden="true" />
                      {peopleIn(item.id)} people
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Workflow className="size-4 text-muted" aria-hidden="true" />
                      {flows} workflows
                    </span>
                  </div>
                  {item.status === "Archived" ? (
                    <p className="mt-auto text-xs text-muted">
                      {(item.records ?? 0).toLocaleString()} records kept for audit and legal purposes.
                    </p>
                  ) : (
                    <div className="mt-auto flex flex-col gap-3">
                      <UsageBar
                        label="Verifications this month"
                        used={item.usage.verifications}
                        limit={item.limits.verifications}
                      />
                      <UsageBar
                        label="Spending this month"
                        used={item.usage.spend}
                        limit={item.limits.spend}
                        format={formatMoney}
                      />
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <AnimatePresence>
        {creating && (
          <WorkspaceFormModal
            userId={userId}
            onClose={() => setCreating(false)}
            onSaved={(id) => {
              setCreating(false);
              navigate(`/workspaces/${id}`, { state: { created: true } });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

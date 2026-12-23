import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  CircleCheck,
  CircleX,
  Download,
  FileText,
  MessageSquareMore,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { buttonClasses } from "../../../../components/ui/buttonClasses";
import { memberName, workspaceName } from "../../../../lib/demoData";
import { workflowName as kybWorkflowName } from "../../../workflows/stores/useWorkflowsStore";
import { KybStatusBadge } from "../BusinessBadges";

// Business name, status and case facts, with the actions this role and status allow.
export function CaseHeader({ item, basePath, backLabel, access, state, open, onDialog }) {
  const { submitted, waiting, decided, canDecide } = state;
  return (
    <div>
      <Link
        to={basePath}
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {backLabel}
      </Link>
      <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-end 2xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{item.business ?? "Business not submitted yet"}</h1>
            <KybStatusBadge status={item.status} />
          </div>
          <p className="mt-1 text-muted">
            <span className="font-mono">{item.id}</span>
            {item.ref && <span className="font-mono"> · {item.ref}</span>} · {kybWorkflowName(item.workflow)} v
            {item.workflowVersion} · {workspaceName(item.workspace)} · reviewer{" "}
            {memberName(item.reviewer) ?? "not assigned"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {submitted && (
            <Link to={`${basePath}/${item.id}/report`} className={buttonClasses({ variant: "outline" })}>
              <FileText className="size-4" aria-hidden="true" />
              Report
            </Link>
          )}
          {submitted && access.canExport && (
            <Button variant="outline" onClick={() => onDialog("export")}>
              <Download className="size-4" aria-hidden="true" />
              Export
            </Button>
          )}
          {waiting && access.canCancel && (
            <Button variant="danger" onClick={() => onDialog("cancel")}>
              <Ban className="size-4" aria-hidden="true" />
              Cancel verification
            </Button>
          )}
          {decided && access.canCreate && (
            <Button variant="outline" onClick={() => onDialog("reverify")}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Verify again
            </Button>
          )}
          {!decided && !waiting && access.canAssign && (
            <Button variant="outline" onClick={() => onDialog("assign")}>
              <UserPlus className="size-4" aria-hidden="true" />
              {item.reviewer ? "Reassign" : "Assign"}
            </Button>
          )}
          {canDecide && (
            <>
              <Button variant="outline" onClick={() => onDialog("request")} disabled={!open.length}>
                <MessageSquareMore className="size-4" aria-hidden="true" />
                Request information
              </Button>
              <Button variant="danger" onClick={() => onDialog("rejected")}>
                <CircleX className="size-4" aria-hidden="true" />
                Reject
              </Button>
              <Button
                onClick={() => onDialog("approved")}
                disabled={open.length > 0}
                aria-describedby={open.length ? "approve-blocked" : undefined}
              >
                <CircleCheck className="size-4" aria-hidden="true" />
                Approve
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { ArrowLeft, Ban, ClipboardCheck, Download, FileText, RefreshCw } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { buttonClasses } from "../../../../components/ui/buttonClasses";
import { workspaceName } from "../../../../lib/demoData";
import { workflowName } from "../../../workflows/stores/useWorkflowsStore";
import { CANCELLABLE_STATUSES } from "../../data/verificationsConfig";
import { RiskBadge, SessionStatusBadge } from "../StatusBadges";

// Back link, session ID with its status and risk, and the actions the role allows.
export function SessionHeader({ record, access, onExport, onCancel }) {
  return (
    <>
      <Link
        to="/verifications/users"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        User verifications
      </Link>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-2xl font-semibold tracking-tight">{record.id}</h1>
            <SessionStatusBadge status={record.status} />
            <RiskBadge level={record.risk} />
          </div>
          <p className="mt-1 text-muted">
            {workflowName(record.workflow)} v{record.workflowVersion} · {workspaceName(record.workspace)} ·{" "}
            {record.environment === "sandbox" ? "Sandbox" : "Production"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {record.status === "review" && access.canOpenReview && (
            <Link to={`/review/${record.id}`} className={buttonClasses()}>
              <ClipboardCheck className="size-4" aria-hidden="true" />
              Review
            </Link>
          )}
          <Link to={`/verifications/users/${record.id}/report`} className={buttonClasses({ variant: "outline" })}>
            <FileText className="size-4" aria-hidden="true" />
            Report
          </Link>
          {access.canExport && (
            <Button variant="outline" onClick={onExport}>
              <Download className="size-4" aria-hidden="true" />
              Export
            </Button>
          )}
          {access.canCreate && (
            <Link
              to={`/verifications/users?new=1&reverify=${record.id}`}
              className={buttonClasses({ variant: "outline" })}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Re-verify
            </Link>
          )}
          {access.canCancel && CANCELLABLE_STATUSES.includes(record.status) && (
            <Button variant="danger" onClick={onCancel}>
              <Ban className="size-4" aria-hidden="true" />
              Cancel session
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

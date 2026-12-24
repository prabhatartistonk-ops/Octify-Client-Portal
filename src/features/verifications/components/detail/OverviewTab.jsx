import { Link } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { getCountry } from "../../../../lib/countries";
import { memberName, workspaceName } from "../../../../lib/demoData";
import { formatDateTime } from "../../../../lib/formatters";
import { workflowName } from "../../../workflows/stores/useWorkflowsStore";
import { DOCUMENT_TYPES, SESSION_STATUSES } from "../../data/verificationsConfig";
import { checkSummary } from "../../utils/checkSummary";
import { Facts, Locked } from "../DetailParts";
import { CheckStatusBadge, RiskBadge, SessionStatusBadge } from "../StatusBadges";

export function OverviewTab({ record, detail, related, access, onShowChecks }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
        <SessionCard record={record} related={related} />
        <ChecksCard checks={detail.checks} onShowAll={onShowChecks} />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <CustomerCard record={record} customer={detail.customer} canSee={access.canSeeCustomer} />
        <RiskCard risk={detail.risk} />
        <FinalResultCard record={record} detail={detail} />
      </div>
    </div>
  );
}

function SessionCard({ record, related }) {
  return (
    <Card>
      <CardHeader title="Session overview" />
      <CardBody className="flex flex-col gap-5">
        <Facts
          items={[
            ["Session ID", record.id],
            ["Customer reference", record.ref],
            ["Company ID", record.companyId],
            ["Workspace", `${workspaceName(record.workspace)} (${record.workspace})`],
            ["Workflow", `${workflowName(record.workflow)} · v${record.workflowVersion}`],
            ["Environment", record.environment === "sandbox" ? "Sandbox" : "Production"],
            ["Created", formatDateTime(record.createdAt)],
            ["Expires", formatDateTime(record.expiresAt)],
            ["Completed", record.completedAt ? formatDateTime(record.completedAt) : "Not yet"],
            ["Assigned reviewer", memberName(record.reviewer ?? record.reviewedBy) ?? "None"],
          ]}
        />
        <div>
          <div className="flex justify-between text-xs">
            <span className="text-muted">Progress</span>
            <span className="text-ink-soft tabular-nums">
              {record.progress.done} of {record.progress.total} steps
            </span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-chart-track"
            role="progressbar"
            aria-label="Verification progress"
            aria-valuemin={0}
            aria-valuemax={record.progress.total}
            aria-valuenow={record.progress.done}
          >
            <div
              className="h-full rounded-full bg-chart-1"
              style={{ width: `${(record.progress.done / record.progress.total) * 100}%` }}
            />
          </div>
        </div>
        {(record.previousSessionId || related.length > 0) && (
          <p className="text-sm text-ink-soft">
            {record.previousSessionId && (
              <>
                Re-verification of{" "}
                <Link
                  to={`/verifications/users/${record.previousSessionId}`}
                  className="font-mono text-brand-fg hover:underline"
                >
                  {record.previousSessionId}
                </Link>
                .{" "}
              </>
            )}
            {related.map((child) => (
              <span key={child.id}>
                Re-verified in{" "}
                <Link to={`/verifications/users/${child.id}`} className="font-mono text-brand-fg hover:underline">
                  {child.id}
                </Link>
                .{" "}
              </span>
            ))}
          </p>
        )}
      </CardBody>
    </Card>
  );
}

function ChecksCard({ checks, onShowAll }) {
  return (
    <Card>
      <CardHeader
        title="Checks"
        action={
          <button
            type="button"
            onClick={onShowAll}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-fg hover:underline"
          >
            All results <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        }
      />
      <ul className="divide-y divide-line">
        {checks.map((check) => (
          <li key={check.key} className="flex items-center justify-between gap-3 px-6 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{check.title}</span>
              <span className="block truncate text-xs text-muted">{check.summary}</span>
            </span>
            <CheckStatusBadge status={check.status} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function CustomerCard({ record, customer, canSee }) {
  const doc = DOCUMENT_TYPES[record.documentType];
  return (
    <Card>
      <CardHeader title="Customer" />
      <CardBody>
        {canSee ? (
          <Facts
            columns={1}
            items={[
              ["Name", customer.name],
              ["Date of birth", customer.dateOfBirth],
              ["Email", customer.email],
              ["Phone", customer.phone],
              ["Country", getCountry(record.country)?.name],
              ["Document", doc?.label],
            ]}
          />
        ) : (
          <Locked text="Customer details are hidden for your role." />
        )}
      </CardBody>
    </Card>
  );
}

function RiskCard({ risk }) {
  return (
    <Card>
      <CardHeader title="Risk" action={<RiskBadge level={risk.level} />} />
      <CardBody className="flex flex-col gap-4">
        <div>
          <p className="text-xs text-muted">Main factors</p>
          <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 text-sm text-ink">
            {risk.factors.map((factor) => (
              <li key={factor}>{factor}</li>
            ))}
          </ul>
        </div>
        <Facts
          columns={1}
          items={[
            ["Score", risk.score == null ? "Not enough information" : `${risk.score} of 100`],
            ["Rule references", risk.rules.length ? risk.rules.join(", ") : "None"],
            ["Confidence", risk.confidence],
          ]}
        />
        <p className="text-xs text-muted">A risk score isn't a guaranteed chance of fraud.</p>
      </CardBody>
    </Card>
  );
}

function FinalResultCard({ record, detail }) {
  const status = SESSION_STATUSES[record.status];
  return (
    <Card>
      <CardHeader title="Final result" action={<SessionStatusBadge status={record.status} />} />
      <CardBody>
        {detail.final ? (
          <Facts
            columns={1}
            items={[
              ["Decision reasons", detail.final.reasons.join("; ")],
              ["Checks", checkSummary(detail.checks)],
              ["Rule versions", detail.final.ruleVersion],
              ["Workflow version", `v${record.workflowVersion}`],
              ["Completed", record.completedAt ? formatDateTime(record.completedAt) : "—"],
              ["Reviewed by", memberName(record.reviewedBy) ?? "Automatic decision"],
            ]}
          />
        ) : (
          <p role="status" className="flex items-center gap-2 text-sm text-muted">
            {record.status === "processing" && (
              <LoaderCircle className="size-4 shrink-0 animate-spin text-brand-fg" aria-hidden="true" />
            )}
            {status.text}. The final result appears when checks finish.
          </p>
        )}
      </CardBody>
    </Card>
  );
}

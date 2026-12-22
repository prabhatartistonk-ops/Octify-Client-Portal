import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  LoaderCircle,
  RefreshCw,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { EmptyView } from "../../../components/ui/StatusViews";
import { getCountry } from "../../../lib/countries";
import { memberName, workspaceName } from "../../../lib/demoData";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { CancelModal } from "../components/CancelModal";
import { Facts, ImageTile, Locked } from "../components/DetailParts";
import { ExportModal } from "../components/ExportModal";
import { ReviewHistory } from "../components/ReviewHistory";
import { CheckStatusBadge, RiskBadge, SessionStatusBadge } from "../components/StatusBadges";
import {
  CANCELLABLE_STATUSES,
  CHECK_ERRORS,
  DOCUMENT_TYPES,
  FINAL_STATUSES,
  SESSION_STATUSES,
  TRANSITIONS,
} from "../data/verificationsConfig";
import { buildDetail } from "../data/verificationsDemo";
import { useRecords } from "../hooks/useRecords";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { getVerificationAccess } from "../utils/access";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { AnimatedTabPanel } from "../../../components/motion/Animated";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";
import { useBrandingStore } from "../../branding/stores/useBrandingStore";
import { SessionLink } from "../components/SessionLink";
import { sessionLink } from "../utils/records";
import { useT } from "../../../hooks/useT";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

function CheckCard({ check }) {
  return (
    <Card>
      <CardHeader title={check.title} description={check.summary} action={<CheckStatusBadge status={check.status} />} />
      <CardBody className="flex flex-col gap-4">
        {check.rows && <Facts items={check.rows} />}
        {check.groups && (
          <div className="grid gap-4 sm:grid-cols-2">
            {check.groups.map((group) => (
              <div key={group.title}>
                <p className="text-xs text-muted">{group.title}</p>
                {group.items.length ? (
                  <ul className="mt-1 flex flex-col gap-0.5 text-sm text-ink">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-muted">None</p>
                )}
              </div>
            ))}
          </div>
        )}
        {check.answers &&
          (check.answers.length ? (
            <dl className="flex flex-col divide-y divide-line">
              {check.answers.map((item) => (
                <div key={item.question} className="grid gap-1 py-2.5 sm:grid-cols-2">
                  <dt className="text-sm text-muted">{item.question}</dt>
                  <dd className="text-sm text-ink">{item.answer}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted">No answers yet.</p>
          ))}
        {check.error && (
          <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            <span className="font-semibold">{CHECK_ERRORS[check.error].label}.</span> {CHECK_ERRORS[check.error].next}
          </p>
        )}
        {check.note && <p className="text-xs text-muted">{check.note}</p>}
      </CardBody>
    </Card>
  );
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "checks", label: "Checks" },
  { id: "documents", label: "Documents & biometrics" },
  { id: "activity", label: "Activity" },
  { id: "reviews", label: "Review history" },
  { id: "billing", label: "Billing", billing: true },
];

// 5.4 Verification details (PR-200), 5.5 status and timeline (PR-068 to PR-070), 5.6 cancel, 5.7 re-verify.

// Splits checks the way the decision engine does (PR-190).
function checkSummary(checks) {
  const groups = [
    ["passed", ["Passed"]],
    ["need attention", ["Warning", "Manual Review Required"]],
    ["failed", ["Failed"]],
    ["pending", ["Not Started", "In Progress"]],
    ["skipped", ["Skipped"]],
    ["unavailable", ["Unavailable"]],
    ["with errors", ["Error"]],
  ];
  return groups
    .map(([label, statuses]) => [label, checks.filter((check) => statuses.includes(check.status)).length])
    .filter(([, count]) => count)
    .map(([label, count]) => `${count} ${label}`)
    .join(" · ");
}

export default function VerificationDetailPage() {
  const t = useT();
  const { id } = useParams();
  const role = useAuthStore((state) => state.user?.role);
  const access = getVerificationAccess(role);
  const records = useRecords();
  const cancelSession = useVerificationsStore((state) => state.cancelSession);
  const record = records.find((item) => item.id === id);
  const detail = useMemo(() => (record ? buildDetail(record) : null), [record]);
  const brandDomain = useBrandingStore((state) => state.domain);
  const [tab, setTab] = useState("overview");
  const [cancelling, setCancelling] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showBiometrics, setShowBiometrics] = useState(false);

  if (!record) {
    return (
      <EmptyView
        icon={FileText}
        title="Session not found"
        text={`No session with ID ${id}, or you don't have access to it.`}
        action={
          <Link to="/verifications/users" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Back to user verifications
          </Link>
        }
      />
    );
  }

  const status = SESSION_STATUSES[record.status];
  const closed = FINAL_STATUSES.includes(record.status);
  const tabs = TABS.filter((item) => !item.billing || access.canSeeBilling);
  const children = records.filter((item) => item.previousSessionId === record.id);
  const doc = DOCUMENT_TYPES[record.documentType];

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
            <Button variant="outline" onClick={() => setExporting(true)}>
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
            <Button variant="danger" onClick={() => setCancelling(true)}>
              <Ban className="size-4" aria-hidden="true" />
              Cancel session
            </Button>
          )}
        </div>
      </div>

      {record.deletion && (
        <Alert tone="warning" title="Deletion requested" className="mb-6">
          Requested by {memberName(record.deletion.requestedBy)} on {formatDateTime(record.deletion.requestedAt)}:{" "}
          {record.deletion.reason}. Waiting for a second Admin to approve.
        </Alert>
      )}
      {["expired", "cancelled", "abandoned"].includes(record.status) && (
        <Alert tone="info" title={`This session is ${status.label.toLowerCase()}`} className="mb-6">
          It accepts no new submissions.
          {record.cancelReason && ` Reason: ${record.cancelReason}.`}
          {access.canCreate && " Use Re-verify to start a new session for this customer."}
        </Alert>
      )}

      {["pending", "inProgress", "resubmission"].includes(record.status) && (
        <SessionLink
          record={record}
          url={sessionLink(record, brandDomain)}
          customer={detail.customer}
          canSend={access.canCreate}
        />
      )}

      <div
        role="tablist"
        aria-label="Session sections"
        className="mb-6 flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "relative -mb-px shrink-0 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
              tab === item.id ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {t(item.label)}
            {tab === item.id && <TabIndicator group="session" />}
          </button>
        ))}
      </div>

      <AnimatedTabPanel key={tab} className="flex flex-col gap-6">
        {tab === "overview" && (
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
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
                  {(record.previousSessionId || children.length > 0) && (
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
                      {children.map((child) => (
                        <span key={child.id}>
                          Re-verified in{" "}
                          <Link
                            to={`/verifications/users/${child.id}`}
                            className="font-mono text-brand-fg hover:underline"
                          >
                            {child.id}
                          </Link>
                          .{" "}
                        </span>
                      ))}
                    </p>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader
                  title="Checks"
                  action={
                    <button
                      type="button"
                      onClick={() => setTab("checks")}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-fg hover:underline"
                    >
                      All results <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  }
                />
                <ul className="divide-y divide-line">
                  {detail.checks.map((check) => (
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
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <Card>
                <CardHeader title="Customer" />
                <CardBody>
                  {access.canSeeCustomer ? (
                    <Facts
                      columns={1}
                      items={[
                        ["Name", detail.customer.name],
                        ["Date of birth", detail.customer.dateOfBirth],
                        ["Email", detail.customer.email],
                        ["Phone", detail.customer.phone],
                        ["Country", getCountry(record.country)?.name],
                        ["Document", doc?.label],
                      ]}
                    />
                  ) : (
                    <Locked text="Customer details are hidden for your role." />
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Risk" action={<RiskBadge level={detail.risk.level} />} />
                <CardBody className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs text-muted">Main factors</p>
                    <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 text-sm text-ink">
                      {detail.risk.factors.map((factor) => (
                        <li key={factor}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                  <Facts
                    columns={1}
                    items={[
                      ["Score", detail.risk.score == null ? "Not enough information" : `${detail.risk.score} of 100`],
                      ["Rule references", detail.risk.rules.length ? detail.risk.rules.join(", ") : "None"],
                      ["Confidence", detail.risk.confidence],
                    ]}
                  />
                  <p className="text-xs text-muted">A risk score isn't a guaranteed chance of fraud.</p>
                </CardBody>
              </Card>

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
                        <LoaderCircle className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />
                      )}
                      {status.text}. The final result appears when checks finish.
                    </p>
                  )}
                </CardBody>
              </Card>
            </div>
          </div>
        )}

        {tab === "checks" && (
          <div className="grid gap-6 xl:grid-cols-2">
            {detail.checks.map((check) => (
              <CheckCard key={check.key} check={check} />
            ))}
            <Card className="xl:col-span-2">
              <CardHeader
                title="Extracted document data (OCR)"
                description={
                  detail.ocr ? `Overall confidence ${detail.ocr.overall}` : "Appears after the document is read."
                }
              />
              {detail.ocr ? (
                access.canSeeCustomer ? (
                  <div className="overflow-x-auto">
                    <Table className="w-full min-w-[560px] text-left text-sm">
                      <THead className="text-xs text-muted">
                        <Tr className="border-b border-line">
                          <Th scope="col" className="px-6 py-2.5 font-medium">
                            Field
                          </Th>
                          <Th scope="col" className="px-3 py-2.5 font-medium">
                            Extracted value
                          </Th>
                          <Th scope="col" className="px-3 py-2.5 font-medium">
                            Reviewer correction
                          </Th>
                          <Th scope="col" className="px-6 py-2.5 text-right font-medium">
                            Confidence
                          </Th>
                        </Tr>
                      </THead>
                      <TBody className="divide-y divide-line">
                        {detail.ocr.fields.map((field) => (
                          <Tr key={field.label}>
                            <Td className="px-6 py-2.5 text-muted">{field.label}</Td>
                            <Td className="px-3 py-2.5 text-ink">{field.value}</Td>
                            <Td className="px-3 py-2.5 text-ink">
                              {field.corrected ?? <span className="text-muted">—</span>}
                            </Td>
                            <Td
                              className={cn(
                                "px-6 py-2.5 text-right tabular-nums",
                                field.confidence < 85 ? "text-warning" : "text-ink-soft",
                              )}
                            >
                              {field.confidence}%
                            </Td>
                          </Tr>
                        ))}
                      </TBody>
                    </Table>
                  </div>
                ) : (
                  <CardBody>
                    <Locked text="Extracted personal data is hidden for your role." />
                  </CardBody>
                )
              ) : null}
            </Card>
            {detail.government && (
              <Card className="xl:col-span-2">
                <CardHeader
                  title="Government database check"
                  description="Checked against an official source. Separate from the document image analysis above."
                  action={<CheckStatusBadge status={detail.government.status === "Matched" ? "Passed" : "Skipped"} />}
                />
                <CardBody>
                  <Facts
                    items={[
                      ["Status", detail.government.status],
                      ["Matched", detail.government.matched.join(", ")],
                      [
                        "Not matched",
                        detail.government.mismatched.length ? detail.government.mismatched.join(", ") : "None",
                      ],
                      ["Provider reference", detail.government.reference],
                      ["Method", detail.government.method],
                      ["Checked at", formatDateTime(detail.government.at)],
                    ]}
                  />
                </CardBody>
              </Card>
            )}
          </div>
        )}

        {tab === "documents" && (
          <>
            <Card>
              <CardHeader title="Document images" description={`${doc?.label} · captured live with the camera`} />
              <CardBody>
                {!access.canSeeDocuments ? (
                  <Locked text="Your role can't view document images." />
                ) : record.progress.done === 0 ? (
                  <p className="text-sm text-muted">No images yet. The customer hasn't captured the document.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <ImageTile label="Front" />
                    {doc?.sides === 2 && <ImageTile label="Back" />}
                  </div>
                )}
              </CardBody>
            </Card>
            <Card>
              <CardHeader
                title="Biometric information"
                description="Selfie and liveness capture. Every view is recorded in the audit log."
              />
              <CardBody className="flex flex-col gap-4">
                {!access.canSeeBiometrics ? (
                  <Locked text="Your role can't view biometric information." />
                ) : record.progress.done < 2 ? (
                  <p className="text-sm text-muted">No biometric capture yet.</p>
                ) : showBiometrics ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <ImageTile label="Selfie" icon={ScanFace} />
                      <ImageTile label="Liveness frame" icon={ScanFace} />
                    </div>
                    <p className="flex items-center gap-2 text-xs text-muted">
                      <ShieldCheck className="size-4" aria-hidden="true" />
                      Your view was recorded in the audit log.
                    </p>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="outline" onClick={() => setShowBiometrics(true)}>
                      <Eye className="size-4" aria-hidden="true" />
                      Show biometric data
                    </Button>
                    <p className="text-sm text-muted">Hidden until you choose to view it.</p>
                  </div>
                )}
              </CardBody>
            </Card>
          </>
        )}

        {tab === "activity" && (
          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader title="Activity timeline" description="Everything recorded for this session, oldest first." />
              <CardBody>
                <ol className="flex flex-col">
                  {detail.timeline.map((event, index) => (
                    <li key={`${event.title}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                      {index < detail.timeline.length - 1 && (
                        <span className="absolute top-4 bottom-0 left-[5px] w-px bg-line" aria-hidden="true" />
                      )}
                      <span
                        className="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-line-strong bg-surface"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{event.title}</p>
                        {event.note && <p className="text-sm text-ink-soft">{event.note}</p>}
                        <p className="text-xs text-muted">
                          {event.actor} · {formatDateTime(event.at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Status" description="Where this session can go next." />
              <CardBody className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted">Now</span>
                  <SessionStatusBadge status={record.status} />
                </div>
                <div>
                  <p className="text-xs text-muted">Allowed next</p>
                  {TRANSITIONS[record.status].length ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {TRANSITIONS[record.status].map((next) => (
                        <SessionStatusBadge key={next} status={next} />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-ink-soft">None. Completed records are never reopened or changed.</p>
                  )}
                </div>
                {closed && <p className="text-xs text-muted">To check this customer again, start a re-verification.</p>}
              </CardBody>
            </Card>
          </div>
        )}

        {tab === "reviews" && (
          <Card>
            <CardHeader title="Review history" />
            <ReviewHistory reviews={detail.reviews} />
          </Card>
        )}

        {tab === "billing" && access.canSeeBilling && (
          <Card>
            <CardHeader title="Billing" description={detail.billing.note} />
            <ul className="divide-y divide-line">
              {detail.billing.items.map((item) => (
                <li key={item.label} className="flex justify-between gap-3 px-6 py-2.5 text-sm">
                  <span className="text-ink-soft">{item.label}</span>
                  <span className="text-ink tabular-nums">
                    {record.environment === "sandbox" ? "Free" : formatMoney(item.amount)}
                  </span>
                </li>
              ))}
              <li className="flex justify-between gap-3 px-6 py-3 font-semibold">
                <span>Total charged</span>
                <span className="tabular-nums">{formatMoney(detail.billing.total)}</span>
              </li>
            </ul>
          </Card>
        )}
      </AnimatedTabPanel>

      <AnimatePresence>
        {cancelling && (
          <CancelModal
            record={record}
            onClose={() => setCancelling(false)}
            onCancelled={(reason) => {
              cancelSession(record.id, reason);
              setCancelling(false);
              setTab("activity");
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {exporting && (
          <ExportModal scope={`Session ${record.id}`} count={1} access={access} onClose={() => setExporting(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

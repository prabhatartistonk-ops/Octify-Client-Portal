import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CircleCheck,
  CircleX,
  FileText,
  Info,
  MessageSquareMore,
  TriangleAlert,
  UserPlus,
} from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { EmptyView } from "../../../components/ui/StatusViews";
import { getCountry } from "../../../lib/countries";
import { memberName, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { ImageTile, Locked } from "../../verifications/components/DetailParts";
import { KybAssignModal, KybDecisionModal, RequestInfoModal, ResolveModal } from "../components/KybModals";
import { OwnershipTree } from "../components/OwnershipTree";
import { KybCheckBadge, KybStatusBadge } from "../components/ReviewBadges";
import { kybWorkflowName } from "../data/kybDemo";
import { useKybCases } from "../stores/useKybStore";
import { getReviewAccess } from "../utils/access";
import { areaResults, openItems, partyOf } from "../utils/kyb";

const TABS = [
  { id: "summary", label: "Summary" },
  { id: "registration", label: "Registration" },
  { id: "documents", label: "Documents" },
  { id: "ownership", label: "Ownership" },
  { id: "representatives", label: "Representatives" },
  { id: "discrepancies", label: "Discrepancies" },
  { id: "history", label: "History" },
];

// 6.8 KYB case (PR-451, PR-452): registration, documents, ownership, representatives and the decision.
export default function KybCasePage() {
  const { caseId } = useParams();
  const user = useAuthStore((state) => state.user);
  const access = getReviewAccess(user?.role, user?.id);
  const item = useKybCases().find((entry) => entry.id === caseId);
  const [tab, setTab] = useState("summary");
  const [dialog, setDialog] = useState(null);

  if (!item || (!access.canSeeAll && item.reviewer !== user?.id)) {
    return (
      <EmptyView
        icon={Building2}
        title="Case not found"
        text={`No business verification case with ID ${caseId}, or you don't have access to it.`}
        action={
          <Link to="/review/kyb" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Back to business verification
          </Link>
        }
      />
    );
  }

  const open = openItems(item);
  const decided = item.status === "approved" || item.status === "rejected";
  const canDecide = !decided && access.canReview(item);
  const unresolved = item.discrepancies.filter((entry) => !entry.resolved).length;
  const tabs = TABS.map((entry) =>
    entry.id === "discrepancies" && unresolved ? { ...entry, count: unresolved } : entry,
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/review/kyb"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Business verification
        </Link>
        <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-end 2xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{item.business}</h1>
              <KybStatusBadge status={item.status} />
            </div>
            <p className="mt-1 text-muted">
              <span className="font-mono">{item.id}</span> · {kybWorkflowName(item.workflow)} v{item.workflowVersion} ·{" "}
              {workspaceName(item.workspace)} · reviewer {memberName(item.reviewer) ?? "not assigned"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!decided && access.canAssign && (
              <Button variant="outline" onClick={() => setDialog({ type: "assign" })}>
                <UserPlus className="size-4" aria-hidden="true" />
                {item.reviewer ? "Reassign" : "Assign"}
              </Button>
            )}
            {canDecide && (
              <>
                <Button variant="outline" onClick={() => setDialog({ type: "request" })} disabled={!open.length}>
                  <MessageSquareMore className="size-4" aria-hidden="true" />
                  Request information
                </Button>
                <Button variant="danger" onClick={() => setDialog({ type: "rejected" })}>
                  <CircleX className="size-4" aria-hidden="true" />
                  Reject
                </Button>
                <Button
                  onClick={() => setDialog({ type: "approved" })}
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

      {canDecide && open.length > 0 && (
        <Alert tone="warning" title={`Approval blocked: ${open.length} open ${open.length === 1 ? "item" : "items"}`}>
          <span id="approve-blocked">
            Every required ownership and authority check must be complete, even when a representative passed their
            identity check.
          </span>
        </Alert>
      )}
      {item.status === "information" && item.request && (
        <Alert tone="info" title="Waiting for the representative">
          {item.request.by} asked on {formatDateTime(item.request.at)} for: {item.request.items.join("; ")}.
        </Alert>
      )}
      {item.decision && (
        <Alert
          tone={item.decision.status === "approved" ? "success" : "danger"}
          title={`${item.decision.status === "approved" ? "Approved" : "Rejected"} by ${item.decision.by}`}
        >
          {item.decision.reason}
          {item.decision.note && `. ${item.decision.note}`} · {formatDateTime(item.decision.at)}
        </Alert>
      )}

      <div role="tablist" aria-label="Case sections" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((entry) => (
          <button
            key={entry.id}
            role="tab"
            type="button"
            aria-selected={tab === entry.id}
            onClick={() => setTab(entry.id)}
            className={cn(
              "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
              tab === entry.id ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {entry.label}
            {entry.count && (
              <span className="rounded-full bg-warning-soft px-1.5 text-xs text-warning tabular-nums">
                {entry.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex flex-col gap-6">
        {tab === "summary" && (
          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader title="Result by area" description="Each area keeps its own result." />
              <ul className="divide-y divide-line">
                {areaResults(item).map((entry) => (
                  <li
                    key={`${entry.area}-${entry.detail ?? ""}`}
                    className="flex items-center justify-between gap-4 px-6 py-3.5"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">{entry.area}</span>
                      {entry.detail && <span className="block text-xs text-muted">{entry.detail}</span>}
                    </span>
                    <KybCheckBadge result={entry.result} />
                  </li>
                ))}
              </ul>
            </Card>
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader title="Business" />
                <CardBody>
                  <dl className="flex flex-col gap-3">
                    {[
                      ["Registered name", item.business],
                      ["Registration number", item.registrationNumber],
                      ["Jurisdiction", getCountry(item.jurisdiction)?.name],
                      ["Created", formatDateTime(item.createdAt)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-muted">{label}</dt>
                        <dd className="text-sm break-words text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Open items" description={open.length ? undefined : "Nothing open."} />
                {open.length > 0 && (
                  <ul className="flex flex-col gap-2 px-6 pb-5">
                    {open.map((entry) => (
                      <li key={entry.text} className="flex items-start gap-2 text-sm text-ink">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                        <span>
                          {entry.text}
                          <span className="block text-xs text-muted">{entry.area}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <p className="flex items-start gap-2 text-sm text-muted xl:col-span-3">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              This case decides the business you're onboarding. Your own company's Production approval isn't affected.
            </p>
          </div>
        )}

        {tab === "registration" && (
          <Card>
            <CardHeader title="Registration details" description="What was submitted, compared with the evidence." />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr className="border-b border-line">
                    <th scope="col" className="px-6 py-2.5 font-medium">
                      Field
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Submitted
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      In the evidence
                    </th>
                    <th scope="col" className="px-6 py-2.5 text-right font-medium">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {item.registration.map((row) => (
                    <tr key={row.label}>
                      <td className="px-6 py-3 text-muted">{row.label}</td>
                      <td className="px-3 py-3 text-ink">{row.submitted}</td>
                      <td className="px-3 py-3 text-ink">{row.evidence}</td>
                      <td className="px-6 py-3 text-right">
                        <KybCheckBadge result={row.result} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === "documents" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {item.documents.map((doc) => (
              <Card key={doc.id}>
                <CardHeader
                  title={doc.name}
                  description={`About ${doc.about}`}
                  action={<KybCheckBadge result={doc.result} />}
                />
                <CardBody className="flex flex-col gap-3">
                  {doc.missing ? (
                    <p className="text-sm text-muted">Waiting for the representative to upload it.</p>
                  ) : access.canSeeDocuments ? (
                    <div className="max-w-xs">
                      <ImageTile label="Uploaded document" icon={FileText} />
                    </div>
                  ) : (
                    <Locked text="Your role can't view case evidence." />
                  )}
                  {doc.note && <p className="text-sm text-ink-soft">{doc.note}</p>}
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {tab === "ownership" && (
          <Card>
            <CardHeader
              title="Ownership structure"
              description="Direct and indirect owners, followed through other companies to the people at the end."
            />
            <CardBody>
              <OwnershipTree item={item} />
            </CardBody>
          </Card>
        )}

        {tab === "representatives" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {item.representatives.map((rep) => (
              <Card key={rep.party}>
                <CardHeader title={partyOf(item, rep.party)?.name} description={rep.role} />
                <ul className="divide-y divide-line">
                  <li className="flex items-start justify-between gap-4 px-6 py-3.5">
                    <span>
                      <span className="block text-sm font-medium text-ink">Identity check</span>
                      {rep.session ? (
                        <Link
                          to={`/verifications/${rep.session}`}
                          className="font-mono text-xs text-brand-fg hover:underline"
                        >
                          {rep.session}
                        </Link>
                      ) : (
                        <span className="text-xs text-muted">Checked in this case</span>
                      )}
                    </span>
                    <KybCheckBadge result={rep.identity} />
                  </li>
                  <li className="flex items-start justify-between gap-4 px-6 py-3.5">
                    <span>
                      <span className="block text-sm font-medium text-ink">Authority to act</span>
                      <span className="text-xs text-muted">{rep.authorityNote}</span>
                    </span>
                    <KybCheckBadge result={rep.authority} />
                  </li>
                </ul>
              </Card>
            ))}
          </div>
        )}

        {tab === "discrepancies" && (
          <Card>
            <CardHeader title="Discrepancies" description="Who resolved each one, when, and with what evidence." />
            {item.discrepancies.length ? (
              <ul className="divide-y divide-line">
                {item.discrepancies.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{entry.issue}</p>
                      <p className="text-xs text-muted">{entry.area}</p>
                      {entry.resolved && (
                        <p className="mt-1 text-sm text-ink-soft">
                          Resolved by {entry.resolved.by} on {formatDateTime(entry.resolved.at)} using{" "}
                          {entry.resolved.evidence}: {entry.resolved.note}
                        </p>
                      )}
                    </div>
                    {entry.resolved ? (
                      <KybCheckBadge result="Passed" />
                    ) : canDecide ? (
                      <Button size="sm" variant="outline" onClick={() => setDialog({ type: "resolve", entry })}>
                        Resolve
                      </Button>
                    ) : (
                      <KybCheckBadge result="More Information Needed" />
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <CardBody>
                <p className="text-sm text-muted">No discrepancies found.</p>
              </CardBody>
            )}
          </Card>
        )}

        {tab === "history" && (
          <Card>
            <CardHeader title="History" />
            <ol className="divide-y divide-line">
              {[...item.history].reverse().map((event, index) => (
                <li
                  key={`${event.at}-${index}`}
                  className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {event.action} · {event.actor}
                    </p>
                    {event.note && <p className="text-sm text-ink-soft">{event.note}</p>}
                  </div>
                  <span className="text-xs text-muted">{formatDateTime(event.at)}</span>
                </li>
              ))}
            </ol>
          </Card>
        )}
      </div>

      {dialog?.type === "request" && <RequestInfoModal item={item} open={open} onClose={() => setDialog(null)} />}
      {(dialog?.type === "approved" || dialog?.type === "rejected") && (
        <KybDecisionModal kind={dialog.type} item={item} blockers={open} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "resolve" && (
        <ResolveModal item={item} discrepancy={dialog.entry} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "assign" && <KybAssignModal item={item} onClose={() => setDialog(null)} />}
    </div>
  );
}

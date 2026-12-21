import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Eye,
  Flag,
  PencilLine,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  TriangleAlert,
  UserPlus,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { EmptyView } from "../../../components/ui/StatusViews";
import { Textarea } from "../../../components/ui/Textarea";
import { getCountry } from "../../../lib/countries";
import { DEMO_TEAM, memberName, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { AssignModal } from "../../verifications/components/BulkActions";
import { Facts, ImageTile, Locked } from "../../verifications/components/DetailParts";
import { ReviewHistory } from "../../verifications/components/ReviewHistory";
import { CheckStatusBadge, RiskBadge, SessionStatusBadge } from "../../verifications/components/StatusBadges";
import { DOCUMENT_TYPES } from "../../verifications/data/verificationsConfig";
import { useRecords } from "../../verifications/hooks/useRecords";
import { useVerificationsStore } from "../../verifications/stores/useVerificationsStore";
import { PriorityBadge, ReviewStatusBadge } from "../components/ReviewBadges";
import { CorrectFieldModal, DecisionModal, EscalateModal, ResubmitModal } from "../components/ReviewModals";
import { getReviewAccess } from "../utils/access";
import { reviewInfo, waitingFor } from "../utils/queue";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";

const DONE = {
  approved: "Verification approved",
  rejected: "Verification rejected",
  resubmission: "Resubmission requested",
};

// 6.3 Review screen, 6.4 escalation, 6.5 history and 6.7 resubmission (PR-204 to PR-217, PR-102, PR-132).
export default function ReviewScreenPage() {
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);
  const access = getReviewAccess(user?.role, user?.id);
  const records = useRecords();
  const record = records.find((item) => item.id === id);
  const decideSession = useVerificationsStore((state) => state.decideSession);
  const escalateSession = useVerificationsStore((state) => state.escalateSession);
  const correctField = useVerificationsStore((state) => state.correctField);
  const addNote = useVerificationsStore((state) => state.addNote);
  const info = useMemo(() => (record ? reviewInfo(record) : null), [record]);
  // The record as it was when this screen opened. A save is refused if someone changed it since (PR-209).
  const [seenVersion, setSeenVersion] = useState(record?.updatedAt ?? null);
  const [dialog, setDialog] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [done, setDone] = useState(null);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [note, setNote] = useState("");

  if (!record) {
    return (
      <EmptyView
        icon={ClipboardCheck}
        title="Record not found"
        text={`No verification with ID ${id}, or you don't have access to it.`}
        action={
          <Link to="/review" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Back to the review queue
          </Link>
        }
      />
    );
  }

  const { detail, reasons, priority, status, submittedAt } = info;
  const doc = DOCUMENT_TYPES[record.documentType];
  const inReview = record.status === "review";
  const canAct = inReview && access.canReview(record);
  const face = detail.checks.find((check) => check.key === "face");
  const suspicious = detail.checks
    .flatMap((check) => check.groups ?? [])
    .filter((group) => group.title === "Possible suspicious activity")
    .flatMap((group) => group.items);
  const someoneElse = record.reviewer && record.reviewer !== user?.id ? memberName(record.reviewer) : null;
  const latestVersion = () => useVerificationsStore.getState().changes[record.id]?.updatedAt ?? null;

  // Runs a review action unless someone else changed the record after it was opened.
  function guarded(action) {
    if ((record.updatedAt ?? null) !== seenVersion) {
      const last = record.notes?.at(-1)?.author ?? record.reviewLog?.at(-1)?.reviewer ?? "Another reviewer";
      setConflict(last);
      setDialog(null);
      return;
    }
    action();
    setSeenVersion(latestVersion());
    setDialog(null);
  }

  function decide(nextStatus) {
    return (payload) =>
      guarded(() => {
        decideSession(record.id, nextStatus, payload);
        if (payload.internalNote) addNote(record.id, payload.internalNote);
        setDone(nextStatus);
      });
  }

  const decisionReason = !inReview
    ? null
    : !access.canReview(record)
      ? someoneElse
        ? `Assigned to ${someoneElse}. Only they or a manager can decide.`
        : "Your role can view this case but can't decide it."
      : null;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div>
        <Link
          to="/review"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Review queue
        </Link>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-2xl font-semibold tracking-tight">{record.id}</h1>
              <SessionStatusBadge status={record.status} />
              <RiskBadge level={record.risk} />
              {inReview && <PriorityBadge priority={priority} long />}
            </div>
            <p className="mt-1 text-muted">
              {record.ref ?? "No reference"} · {workflowName(record.workflow)} v{record.workflowVersion} ·{" "}
              {workspaceName(record.workspace)} · submitted {waitingFor(submittedAt)} ago
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {inReview && <ReviewStatusBadge status={status} />}
            {inReview && access.canAssign && (
              <Button variant="outline" onClick={() => setDialog({ type: "assign" })}>
                <UserPlus className="size-4" aria-hidden="true" />
                {record.reviewer ? "Reassign" : "Assign"}
              </Button>
            )}
            <Link to={`/verifications/users/${record.id}`} className={buttonClasses({ variant: "outline" })}>
              Open verification
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {done && (
        <Alert
          tone="success"
          title={DONE[done]}
          action={
            <Link to="/review" className="text-sm font-semibold text-brand-fg hover:underline">
              Back to the review queue
            </Link>
          }
        >
          The session status and review history are updated.
        </Alert>
      )}
      {!done && !inReview && (
        <Alert tone="info" title="This record isn't waiting for review">
          It's {record.status === "resubmission" ? "waiting for the customer to resubmit" : "already decided"}. The
          evidence and history stay available below.
        </Alert>
      )}
      {conflict && (
        <Alert
          tone="warning"
          title="Updated by another reviewer"
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSeenVersion(record.updatedAt ?? null);
                setConflict(null);
              }}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Load the latest version
            </Button>
          }
        >
          {conflict} changed this record after you opened it, so nothing was saved. Check what changed, then decide
          again.
        </Alert>
      )}
      {inReview && someoneElse && !done && (
        <Alert tone="info" title={`Assigned to ${someoneElse}`}>
          They may have it open. If they save first, you'll be asked to reload before your decision is saved.
        </Alert>
      )}
      {inReview && record.escalation && (
        <Alert tone="warning" title={`Escalated to ${memberName(record.escalation.to)}`}>
          {memberName(record.escalation.by)} on {formatDateTime(record.escalation.at)}: {record.escalation.note}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-3">
          <Card>
            <CardHeader title="Identity document" description={`${doc?.label} · ${getCountry(record.country)?.name}`} />
            <CardBody>
              {!access.canSeeDocuments ? (
                <Locked text="Your role can't view identity documents." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <ImageTile label="Front" />
                  {doc?.sides === 2 && <ImageTile label="Back" />}
                </div>
              )}
            </CardBody>
          </Card>

          {face && (
            <Card>
              <CardHeader
                title="Face comparison"
                description="Selfie next to the document photo. Every view is recorded in the audit log."
                action={<CheckStatusBadge status={face.status} />}
              />
              <CardBody className="flex flex-col gap-4">
                {!access.canSeeBiometrics ? (
                  <Locked text="Your role can't view facial images." />
                ) : showBiometrics ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <ImageTile label="Photo on the document" icon={ScanFace} />
                      <ImageTile label="Live selfie" icon={ScanFace} />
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
                      Show facial images
                    </Button>
                    <p className="text-sm text-muted">Hidden until you choose to view them.</p>
                  </div>
                )}
                <Facts items={face.rows.filter(([label]) => label !== "Processing time")} />
                <p className="text-xs text-muted">{face.note}</p>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader title="Verification results" description={`${detail.checks.length} checks in this workflow`} />
            <ul className="divide-y divide-line">
              {detail.checks.map((check) => (
                <li key={check.key} className="flex items-start justify-between gap-4 px-6 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{check.title}</p>
                    <p className="text-sm text-muted">{check.summary}</p>
                  </div>
                  <CheckStatusBadge status={check.status} />
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader
              title={inReview ? "Why this needs review" : "Risk reasons"}
              action={<RiskBadge level={detail.risk.level} />}
            />
            <CardBody className="flex flex-col gap-4">
              <ul className="flex flex-col gap-2">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2.5 text-sm text-ink">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                    {reason}
                  </li>
                ))}
              </ul>
              <Facts
                columns={1}
                items={[
                  ["Fraud indicators", suspicious.length ? suspicious.join(", ") : "None found"],
                  ["Rules applied", detail.risk.rules.length ? detail.risk.rules.join(", ") : "None"],
                  ["Risk confidence", detail.risk.confidence],
                ]}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Customer" />
            <CardBody>
              {access.canSeeCustomer ? (
                <Facts
                  items={[
                    ["Name", detail.customer.name],
                    ["Date of birth", detail.customer.dateOfBirth],
                    ["Email", detail.customer.email],
                    ["Phone", detail.customer.phone],
                    ["Country", getCountry(record.country)?.name],
                    ["Address", detail.customer.address],
                  ]}
                />
              ) : (
                <Locked text="Customer details are hidden for your role." />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Extracted data (OCR)"
              description={detail.ocr ? `Overall confidence ${detail.ocr.overall}` : "No document read yet."}
            />
            {detail.ocr && access.canSeeCustomer ? (
              <ul className="divide-y divide-line">
                {detail.ocr.fields.map((field) => (
                  <li key={field.label} className="flex items-start gap-3 px-6 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted">{field.label}</p>
                      <p className="text-sm break-words text-ink">{field.corrected ?? field.value}</p>
                      {field.corrected && (
                        <p className="text-xs text-muted">
                          Original: {field.value}
                          {field.correction && ` · corrected by ${field.correction.by}`}
                        </p>
                      )}
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-xs tabular-nums",
                        field.confidence < 85 ? "text-warning" : "text-muted",
                      )}
                    >
                      {field.confidence}%
                    </span>
                    {canAct && (
                      <button
                        type="button"
                        onClick={() => setDialog({ type: "correct", field })}
                        aria-label={`Correct ${field.label}`}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
                      >
                        <PencilLine className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : detail.ocr ? (
              <CardBody>
                <Locked text="Extracted personal data is hidden for your role." />
              </CardBody>
            ) : null}
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Internal notes" description="Only your team sees these." />
          <CardBody className="flex flex-col gap-4">
            {record.notes?.length ? (
              <ul className="flex flex-col gap-3">
                {record.notes.map((item, index) => (
                  <li key={`${item.at}-${index}`} className="rounded-xl bg-surface-muted/60 px-4 py-3">
                    <p className="text-sm text-ink">{item.text}</p>
                    <p className="mt-1 text-xs text-muted">
                      {item.author} · {formatDateTime(item.at)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No notes yet.</p>
            )}
            {canAct && (
              <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!note.trim()) return;
                  guarded(() => addNote(record.id, note.trim()));
                  setNote("");
                }}
              >
                <Textarea
                  label="Add a note"
                  name="note"
                  rows={2}
                  maxLength={500}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
                <Button type="submit" variant="outline" size="sm" className="self-end" disabled={!note.trim()}>
                  Add note
                </Button>
              </form>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Review history" />
          <ReviewHistory reviews={detail.reviews} empty="No review actions yet." />
        </Card>
      </div>

      {inReview && !done && (
        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 2xl:-mx-10 2xl:px-10">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <p
              className={cn(
                "mr-auto min-w-0 basis-full text-sm 2xl:basis-auto",
                decisionReason ? "text-warning" : "hidden text-muted 2xl:block",
              )}
            >
              {decisionReason ?? "Every decision needs a reason and is saved to the review history."}
            </p>
            {import.meta.env.DEV && canAct && (
              <button
                type="button"
                onClick={() => addNote(record.id, "Checked the document photo again.", DEMO_TEAM[1].name)}
                className="mr-auto h-9 rounded-full border border-dashed border-line-strong px-3 text-xs font-medium text-muted hover:text-ink 2xl:mr-0"
              >
                Demo: another reviewer saves
              </button>
            )}
            <Button variant="outline" disabled={!canAct} onClick={() => setDialog({ type: "escalate" })}>
              <Flag className="size-4" aria-hidden="true" />
              Escalate
            </Button>
            <Button variant="outline" disabled={!canAct} onClick={() => setDialog({ type: "resubmission" })}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Request resubmission
            </Button>
            <Button variant="danger" disabled={!canAct} onClick={() => setDialog({ type: "rejected" })}>
              <CircleX className="size-4" aria-hidden="true" />
              Reject
            </Button>
            <Button disabled={!canAct} onClick={() => setDialog({ type: "approved" })}>
              <CircleCheck className="size-4" aria-hidden="true" />
              Approve
            </Button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {(dialog?.type === "approved" || dialog?.type === "rejected") && (
          <DecisionModal
            kind={dialog.type}
            record={record}
            onClose={() => setDialog(null)}
            onSubmit={decide(dialog.type)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "resubmission" && (
          <ResubmitModal
            record={record}
            workflow={detail.workflow}
            onClose={() => setDialog(null)}
            onSubmit={decide("resubmission")}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "escalate" && (
          <EscalateModal
            record={record}
            onClose={() => setDialog(null)}
            onSubmit={(payload) => guarded(() => escalateSession(record.id, payload.to, payload.note))}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "correct" && (
          <CorrectFieldModal
            record={record}
            field={dialog.field}
            onClose={() => setDialog(null)}
            onSubmit={(payload) => guarded(() => correctField(record.id, payload))}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "assign" && (
          <AssignModal
            records={[record]}
            onClose={() => setDialog(null)}
            onDone={() => {
              setSeenVersion(latestVersion());
              setDialog(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

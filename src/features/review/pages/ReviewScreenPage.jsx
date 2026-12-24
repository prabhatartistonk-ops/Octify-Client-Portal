import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ClipboardCheck } from "lucide-react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardHeader } from "../../../components/ui/Card";
import { EmptyView } from "../../../components/ui/StatusViews";
import { DEMO_TEAM, memberName } from "../../../lib/demoData";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { ReviewHistory } from "../../verifications/components/ReviewHistory";
import { useRecords } from "../../verifications/hooks/useRecords";
import { useVerificationsStore } from "../../verifications/stores/useVerificationsStore";
import { sessionImages } from "../../verifications/utils/sessionImages";
import { CaseFactsCards } from "../components/screen/CaseFactsCards";
import { DecisionBar } from "../components/screen/DecisionBar";
import { DocumentCard, FaceCard, ResultsCard } from "../components/screen/EvidenceCards";
import { NotesCard } from "../components/screen/NotesCard";
import { ReviewDialogs } from "../components/screen/ReviewDialogs";
import { ReviewHeader } from "../components/screen/ReviewHeader";
import { ReviewNotices } from "../components/screen/ReviewNotices";
import { useReviewGuard } from "../hooks/useReviewGuard";
import { getReviewAccess } from "../utils/access";
import { reviewInfo } from "../utils/queue";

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
  const guard = useReviewGuard(record);
  const [dialog, setDialog] = useState(null);
  const [done, setDone] = useState(null);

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

  const { detail, reasons } = info;
  const inReview = record.status === "review";
  const canAct = inReview && access.canReview(record);
  const face = detail.checks.find((check) => check.key === "face");
  const images = sessionImages(record, detail.customer);
  const someoneElse = record.reviewer && record.reviewer !== user?.id ? memberName(record.reviewer) : null;
  const blockedReason =
    inReview && !access.canReview(record)
      ? someoneElse
        ? `Assigned to ${someoneElse}. Only they or a manager can decide.`
        : "Your role can view this case but can't decide it."
      : null;

  // Every save from a dialog goes through the guard, then the dialog closes either way.
  const save = (action) => {
    guard.guarded(action);
    setDialog(null);
  };
  const decide = (nextStatus) => (payload) =>
    save(() => {
      decideSession(record.id, nextStatus, payload);
      if (payload.internalNote) addNote(record.id, payload.internalNote);
      setDone(nextStatus);
    });

  return (
    <div className="flex flex-col gap-6 pb-24">
      <ReviewHeader
        record={record}
        info={info}
        inReview={inReview}
        canAssign={access.canAssign}
        onAssign={() => setDialog({ type: "assign" })}
      />
      <ReviewNotices
        record={record}
        inReview={inReview}
        done={done}
        conflict={guard.conflict}
        onReload={guard.reload}
        someoneElse={someoneElse}
      />

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-3">
          <DocumentCard record={record} images={images} canSee={access.canSeeDocuments} />
          {face && <FaceCard face={face} images={images} canSee={access.canSeeBiometrics} />}
          <ResultsCard checks={detail.checks} />
        </div>
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <CaseFactsCards
            record={record}
            detail={detail}
            reasons={reasons}
            inReview={inReview}
            canSeeCustomer={access.canSeeCustomer}
            canCorrect={canAct}
            onCorrect={(field) => setDialog({ type: "correct", field })}
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <NotesCard
          notes={record.notes}
          canAdd={canAct}
          onAdd={(text) => guard.guarded(() => addNote(record.id, text))}
        />
        <Card>
          <CardHeader title="Review history" />
          <ReviewHistory reviews={detail.reviews} empty="No review actions yet." />
        </Card>
      </div>

      {inReview && !done && (
        <DecisionBar
          canAct={canAct}
          blockedReason={blockedReason}
          onDialog={(type) => setDialog({ type })}
          onDemoSave={() => addNote(record.id, "Checked the document photo again.", DEMO_TEAM[1].name)}
        />
      )}

      <ReviewDialogs
        dialog={dialog}
        record={record}
        workflow={detail.workflow}
        onClose={() => setDialog(null)}
        onDecide={decide}
        onEscalate={(payload) => save(() => escalateSession(record.id, payload.to, payload.note))}
        onCorrect={(payload) => save(() => correctField(record.id, payload))}
        onAssigned={() => {
          guard.markSeen();
          setDialog(null);
        }}
      />
    </div>
  );
}

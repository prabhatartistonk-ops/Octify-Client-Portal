import { AnimatePresence } from "motion/react";
import { AssignModal } from "../../../verifications/components/BulkActions";
import { CorrectFieldModal, DecisionModal, EscalateModal, ResubmitModal } from "../ReviewModals";

export function ReviewDialogs({ dialog, record, workflow, onClose, onDecide, onEscalate, onCorrect, onAssigned }) {
  return (
    <>
      <AnimatePresence>
        {(dialog?.type === "approved" || dialog?.type === "rejected") && (
          <DecisionModal kind={dialog.type} record={record} onClose={onClose} onSubmit={onDecide(dialog.type)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "resubmission" && (
          <ResubmitModal record={record} workflow={workflow} onClose={onClose} onSubmit={onDecide("resubmission")} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "escalate" && <EscalateModal record={record} onClose={onClose} onSubmit={onEscalate} />}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "correct" && (
          <CorrectFieldModal record={record} field={dialog.field} onClose={onClose} onSubmit={onCorrect} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "assign" && <AssignModal records={[record]} onClose={onClose} onDone={onAssigned} />}
      </AnimatePresence>
    </>
  );
}

import { AnimatePresence } from "motion/react";
import { ExportModal } from "../../../verifications/components/ExportModal";
import { KYB_EXPORT_FIELDS } from "../../data/businessConfig";
import { CancelCaseModal, KybAssignModal, KybDecisionModal, RequestInfoModal, ResolveModal } from "../BusinessModals";
import { NewBusinessModal } from "../NewBusinessModal";

// The dialog that is open on the case page, if any.
export function CaseDialogs({ dialog, item, open, access, basePath, onClose }) {
  return (
    <>
      <AnimatePresence>
        {dialog?.type === "request" && <RequestInfoModal item={item} open={open} onClose={onClose} />}
      </AnimatePresence>
      <AnimatePresence>
        {(dialog?.type === "approved" || dialog?.type === "rejected") && (
          <KybDecisionModal kind={dialog.type} item={item} blockers={open} onClose={onClose} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "resolve" && <ResolveModal item={item} discrepancy={dialog.entry} onClose={onClose} />}
      </AnimatePresence>
      <AnimatePresence>{dialog?.type === "assign" && <KybAssignModal item={item} onClose={onClose} />}</AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "cancel" && <CancelCaseModal item={item} onClose={onClose} />}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "reverify" && <NewBusinessModal previous={item} basePath={basePath} onClose={onClose} />}
      </AnimatePresence>
      <AnimatePresence>
        {dialog?.type === "export" && (
          <ExportModal
            title="Export business verification data"
            scope={item.business}
            count={1}
            access={access}
            fieldList={KYB_EXPORT_FIELDS}
            isAllowed={() => access.canSeeDocuments}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}

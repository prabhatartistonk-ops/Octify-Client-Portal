import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Building2 } from "lucide-react";
import { AnimatedTabPanel } from "../../../components/motion/Animated";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { EmptyView } from "../../../components/ui/StatusViews";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { CaseDialogs } from "../components/case/CaseDialogs";
import { CaseHeader } from "../components/case/CaseHeader";
import { CaseHistory } from "../components/case/CaseHistory";
import { CaseNotices } from "../components/case/CaseNotices";
import { CaseTabs } from "../components/case/CaseTabs";
import { DiscrepanciesTab } from "../components/case/DiscrepanciesTab";
import { DocumentsTab } from "../components/case/DocumentsTab";
import { NotSubmitted } from "../components/case/NotSubmitted";
import { OwnershipTab } from "../components/case/OwnershipTab";
import { RegistrationTab } from "../components/case/RegistrationTab";
import { RepresentativesTab } from "../components/case/RepresentativesTab";
import { SummaryTab } from "../components/case/SummaryTab";
import { FINAL_KYB_STATUSES } from "../data/businessConfig";
import { useBusinessCases } from "../stores/useBusinessStore";
import { getBusinessAccess } from "../utils/access";
import { openItems } from "../utils/kyb";

const TABS = [
  { id: "summary", label: "Summary" },
  { id: "registration", label: "Registration" },
  { id: "documents", label: "Documents" },
  { id: "ownership", label: "Ownership" },
  { id: "representatives", label: "Representatives" },
  { id: "discrepancies", label: "Discrepancies" },
  { id: "history", label: "History" },
];

/*
  Business verification case (PR-451, PR-452): registration, documents, ownership, representatives and the
  decision, plus report, export and re-verification (PR-201 to PR-203). basePath keeps the user in the menu
  they came from (Verifications or Manual Review).
*/
export default function BusinessCasePage({
  basePath = "/verifications/business",
  backLabel = "Business verifications",
}) {
  const { caseId } = useParams();
  const user = useAuthStore((state) => state.user);
  const access = getBusinessAccess(user?.role, user?.id);
  const cases = useBusinessCases();
  const item = cases.find((entry) => entry.id === caseId);
  const [tab, setTab] = useState("summary");
  const [dialog, setDialog] = useState(null);

  if (!item || (!access.canSeeAll && item.reviewer !== user?.id)) {
    return (
      <EmptyView
        icon={Building2}
        title="Case not found"
        text={`No business verification case with ID ${caseId}, or you don't have access to it.`}
        action={
          <Link to={basePath} className={buttonClasses({ variant: "outline", size: "sm" })}>
            Back to {backLabel.toLowerCase()}
          </Link>
        }
      />
    );
  }

  const open = openItems(item);
  const decided = FINAL_KYB_STATUSES.includes(item.status);
  const waiting = item.status === "waiting";
  const submitted = item.registration.length > 0;
  const canDecide = !decided && !waiting && access.canDecide(item);
  const unresolved = item.discrepancies.filter((entry) => !entry.resolved).length;
  const tabs = TABS.map((entry) =>
    entry.id === "discrepancies" && unresolved ? { ...entry, count: unresolved } : entry,
  );

  return (
    <div className="flex flex-col gap-6">
      <CaseHeader
        item={item}
        basePath={basePath}
        backLabel={backLabel}
        access={access}
        state={{ submitted, waiting, decided, canDecide }}
        open={open}
        onDialog={(type) => setDialog({ type })}
      />
      <CaseNotices
        item={item}
        basePath={basePath}
        open={open}
        canDecide={canDecide}
        later={cases.filter((entry) => entry.previousCaseId === item.id)}
      />

      {submitted ? (
        <>
          <CaseTabs tabs={tabs} tab={tab} onChange={setTab} />
          <AnimatedTabPanel key={tab} className="flex flex-col gap-6">
            {tab === "summary" && <SummaryTab item={item} open={open} />}
            {tab === "registration" && <RegistrationTab item={item} />}
            {tab === "documents" && <DocumentsTab item={item} canSeeDocuments={access.canSeeDocuments} />}
            {tab === "ownership" && <OwnershipTab item={item} />}
            {tab === "representatives" && <RepresentativesTab item={item} />}
            {tab === "discrepancies" && (
              <DiscrepanciesTab
                item={item}
                canDecide={canDecide}
                onResolve={(entry) => setDialog({ type: "resolve", entry })}
              />
            )}
            {tab === "history" && <CaseHistory history={item.history} />}
          </AnimatedTabPanel>
        </>
      ) : (
        <NotSubmitted item={item} waiting={waiting} />
      )}

      <CaseDialogs
        dialog={dialog}
        item={item}
        open={open}
        access={access}
        basePath={basePath}
        onClose={() => setDialog(null)}
      />
    </div>
  );
}

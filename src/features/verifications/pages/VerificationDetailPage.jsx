import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedTabPanel } from "../../../components/motion/Animated";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Card, CardHeader } from "../../../components/ui/Card";
import { EmptyView } from "../../../components/ui/StatusViews";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useBrandingStore } from "../../branding/stores/useBrandingStore";
import { CancelModal } from "../components/CancelModal";
import { ActivityTab } from "../components/detail/ActivityTab";
import { BillingTab } from "../components/detail/BillingTab";
import { ChecksTab } from "../components/detail/ChecksTab";
import { DocumentsTab } from "../components/detail/DocumentsTab";
import { OverviewTab } from "../components/detail/OverviewTab";
import { SessionHeader } from "../components/detail/SessionHeader";
import { SessionNotices } from "../components/detail/SessionNotices";
import { SessionTabs } from "../components/detail/SessionTabs";
import { ExportModal } from "../components/ExportModal";
import { ReviewHistory } from "../components/ReviewHistory";
import { SessionLink } from "../components/SessionLink";
import { buildDetail } from "../data/verificationsDemo";
import { useRecords } from "../hooks/useRecords";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { getVerificationAccess } from "../utils/access";
import { sessionLink } from "../utils/records";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "checks", label: "Checks" },
  { id: "documents", label: "Documents & biometrics" },
  { id: "activity", label: "Activity" },
  { id: "reviews", label: "Review history" },
  { id: "billing", label: "Billing", billing: true },
];

// 5.4 Verification details (PR-200), 5.5 status and timeline (PR-068 to PR-070), 5.6 cancel, 5.7 re-verify.
export default function VerificationDetailPage() {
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

  const tabs = TABS.filter((item) => !item.billing || access.canSeeBilling);

  return (
    <>
      <SessionHeader
        record={record}
        access={access}
        onExport={() => setExporting(true)}
        onCancel={() => setCancelling(true)}
      />
      <SessionNotices record={record} canCreate={access.canCreate} />
      {["pending", "inProgress", "resubmission"].includes(record.status) && (
        <SessionLink
          record={record}
          url={sessionLink(record, brandDomain)}
          customer={detail.customer}
          canSend={access.canCreate}
        />
      )}
      <SessionTabs tabs={tabs} tab={tab} onChange={setTab} />

      <AnimatedTabPanel key={tab} className="flex flex-col gap-6">
        {tab === "overview" && (
          <OverviewTab
            record={record}
            detail={detail}
            related={records.filter((item) => item.previousSessionId === record.id)}
            access={access}
            onShowChecks={() => setTab("checks")}
          />
        )}
        {tab === "checks" && <ChecksTab detail={detail} canSeeCustomer={access.canSeeCustomer} />}
        {tab === "documents" && (
          <DocumentsTab
            record={record}
            customer={detail.customer}
            access={access}
            showBiometrics={showBiometrics}
            onShowBiometrics={() => setShowBiometrics(true)}
          />
        )}
        {tab === "activity" && <ActivityTab record={record} timeline={detail.timeline} />}
        {tab === "reviews" && (
          <Card>
            <CardHeader title="Review history" />
            <ReviewHistory reviews={detail.reviews} />
          </Card>
        )}
        {tab === "billing" && access.canSeeBilling && <BillingTab record={record} billing={detail.billing} />}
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

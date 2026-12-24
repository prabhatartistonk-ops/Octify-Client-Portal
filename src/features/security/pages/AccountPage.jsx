import { Button } from "../../../components/ui/Button";
import { useOnboardingStatus } from "../../onboarding/stores/useOnboardingStore";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { CloseAccount } from "../components/account/CloseAccount";
import { ClosedAccount } from "../components/account/ClosedAccount";
import { DataExport } from "../components/account/DataExport";
import { useSecurityAccess } from "../hooks/useSecurityAccess";
import { exportState, useAccountStore } from "../stores/useAccountStore";

// Account & data: export everything, ask to close the account, and what's left once it's closed.
export default function AccountPage() {
  const { userId, canManage } = useSecurityAccess();
  const status = useOnboardingStatus();
  const closure = useAccountStore((state) => state.closure);
  const exports = useAccountStore((state) => state.exports);
  const closeNow = useAccountStore((state) => state.closeNow);
  const reopenDemo = useAccountStore((state) => state.reopenDemo);
  const storageOwn = useStorageStore((state) => state.connection?.mode === "client");
  const closed = status === "Closed";
  const hasExport = exports.some((item) => ["Ready", "Preparing"].includes(exportState(item)));

  return (
    <div className="flex flex-col gap-5">
      {closed && <ClosedAccount closure={closure} />}
      <DataExport userId={userId} canManage={canManage} storageOwn={storageOwn} closed={closed} />
      {!closed && <CloseAccount userId={userId} canManage={canManage} hasExport={hasExport} onDemoClose={closeNow} />}
      {closed && import.meta.env.DEV && (
        <div>
          <Button size="sm" variant="ghost" onClick={reopenDemo}>
            Demo: open the account again
          </Button>
        </div>
      )}
    </div>
  );
}

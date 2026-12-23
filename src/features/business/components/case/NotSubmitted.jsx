import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { formatDateTime } from "../../../../lib/formatters";
import { CopyLink } from "../../../verifications/components/CopyLink";
import { CaseHistory } from "./CaseHistory";

// Before the business sends its details: the link to share, or why the case closed early.
export function NotSubmitted({ item, waiting }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader
          title={waiting ? "Waiting for the business" : "Nothing was submitted"}
          description={
            waiting
              ? "The representative hasn't submitted the business details yet."
              : "The case closed before the business sent any details."
          }
        />
        {waiting && (
          <CardBody className="flex flex-col gap-4">
            <CopyLink url={item.url} />
            <p className="text-sm text-muted">Link expires {formatDateTime(item.expiresAt)}.</p>
          </CardBody>
        )}
      </Card>
      <CaseHistory history={item.history} compact />
    </div>
  );
}

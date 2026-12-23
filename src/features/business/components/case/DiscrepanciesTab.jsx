import { Button } from "../../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { formatDateTime } from "../../../../lib/formatters";
import { KybCheckBadge } from "../BusinessBadges";

export function DiscrepanciesTab({ item, canDecide, onResolve }) {
  return (
    <Card>
      <CardHeader title="Discrepancies" description="Who resolved each one, when, and with what evidence." />
      {item.discrepancies.length ? (
        <ul className="divide-y divide-line">
          {item.discrepancies.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-start sm:justify-between">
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
                <Button size="sm" variant="outline" onClick={() => onResolve(entry)}>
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
  );
}

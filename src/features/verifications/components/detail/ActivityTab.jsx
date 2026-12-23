import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { formatDateTime } from "../../../../lib/formatters";
import { FINAL_STATUSES, TRANSITIONS } from "../../data/verificationsConfig";
import { SessionStatusBadge } from "../StatusBadges";

// What happened, oldest first, and the statuses this session can still move to (PR-068 to PR-070).
export function ActivityTab({ record, timeline }) {
  const closed = FINAL_STATUSES.includes(record.status);
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader title="Activity timeline" description="Everything recorded for this session, oldest first." />
        <CardBody>
          <ol className="flex flex-col">
            {timeline.map((event, index) => (
              <li key={`${event.title}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                {index < timeline.length - 1 && (
                  <span className="absolute top-4 bottom-0 left-[5px] w-px bg-line" aria-hidden="true" />
                )}
                <span
                  className="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-line-strong bg-surface"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{event.title}</p>
                  {event.note && <p className="text-sm text-ink-soft">{event.note}</p>}
                  <p className="text-xs text-muted">
                    {event.actor} · {formatDateTime(event.at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Status" description="Where this session can go next." />
        <CardBody className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Now</span>
            <SessionStatusBadge status={record.status} />
          </div>
          <div>
            <p className="text-xs text-muted">Allowed next</p>
            {TRANSITIONS[record.status].length ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TRANSITIONS[record.status].map((next) => (
                  <SessionStatusBadge key={next} status={next} />
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">None. Completed records are never reopened or changed.</p>
            )}
          </div>
          {closed && <p className="text-xs text-muted">To check this customer again, start a re-verification.</p>}
        </CardBody>
      </Card>
    </div>
  );
}

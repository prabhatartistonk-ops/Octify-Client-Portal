import { Card, CardHeader } from "../../../../components/ui/Card";
import { formatDateTime } from "../../../../lib/formatters";
import { cn } from "../../../../lib/utils";

// Everything done on the case, newest first. `compact` (a narrow column) puts the time under each event.
export function CaseHistory({ history, compact = false }) {
  return (
    <Card>
      <CardHeader title="History" />
      <ol className="divide-y divide-line">
        {[...history].reverse().map((event, index) => (
          <li
            key={`${event.at}-${index}`}
            className={cn("flex flex-col gap-1 px-6", compact ? "py-3.5" : "py-4 sm:flex-row sm:justify-between")}
          >
            <div>
              <p className="text-sm font-medium text-ink">
                {event.action} · {event.actor}
              </p>
              {event.note && <p className="text-sm text-ink-soft">{event.note}</p>}
            </div>
            <span className="text-xs text-muted">{formatDateTime(event.at)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

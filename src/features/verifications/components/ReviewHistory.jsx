import { formatDateTime } from "../../../lib/formatters";
import { SessionStatusBadge } from "./StatusBadges";

// Review history (PR-211): who did what, status before and after, the reason and when.
export function ReviewHistory({ reviews, empty = "No manual review. The decision was made automatically." }) {
  if (!reviews.length) return <p className="px-6 py-5 text-sm text-muted">{empty}</p>;
  return (
    <ol className="divide-y divide-line">
      {reviews.map((review, index) => (
        <li key={`${review.at}-${index}`} className="flex flex-col gap-1.5 px-6 py-4 sm:flex-row sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">
              {review.decision} · {review.reviewer}
            </p>
            {review.from && review.to && review.from !== review.to && (
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                <SessionStatusBadge status={review.from} />
                <span aria-hidden="true">→</span>
                <span className="sr-only">changed to</span>
                <SessionStatusBadge status={review.to} />
              </p>
            )}
            {review.note && <p className="mt-1 text-sm text-ink-soft">{review.note}</p>}
          </div>
          <span className="shrink-0 text-xs text-muted">{formatDateTime(review.at)}</span>
        </li>
      ))}
    </ol>
  );
}

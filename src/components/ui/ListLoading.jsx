import { SkeletonTable } from "./Skeleton";
import { ErrorBox } from "./StatusViews";

// Placeholder rows while a list loads (PRD 60.6).
export function ListLoading({ rows = 6, columns = 5, label = "Loading" }) {
  return (
    <div role="status" aria-live="polite" className="px-5 py-6">
      <span className="sr-only">{label}…</span>
      <SkeletonTable rows={rows} columns={columns} />
    </div>
  );
}

// A list that couldn't load (PR-416): what happened, that nothing was lost, and a way to try again.
export function ListError({ what, onRetry }) {
  return (
    <div className="p-5">
      <ErrorBox
        message={`We couldn't load ${what}. Nothing was changed. Check your connection and try again.`}
        requestId="req_demo_503"
        onRetry={onRetry}
      />
    </div>
  );
}

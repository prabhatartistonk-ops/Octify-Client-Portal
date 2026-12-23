import { Link } from "react-router-dom";
import { FileSearch, Plus, Search } from "lucide-react";
import { buttonClasses } from "../../../../components/ui/buttonClasses";

// Nothing in this workspace yet (PRD 60.5).
export function NoRecords({ canCreate, onCreate }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
      <FileSearch className="size-6 text-muted" aria-hidden="true" />
      <p className="font-semibold">No verifications in this workspace yet</p>
      <p className="max-w-sm text-sm text-muted">
        Sessions show up here once a customer starts one. Create a session yourself, or publish a workflow and connect
        your app.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {canCreate && (
          <button type="button" onClick={onCreate} className={buttonClasses({ size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" />
            New verification
          </button>
        )}
        <Link to="/workflows" className={buttonClasses({ size: "sm", variant: "outline" })}>
          Set up a workflow
        </Link>
      </div>
    </div>
  );
}

// Records exist, but none match the view and filters.
export function NoMatches({ restingReview, changed, showAllView, onReset, onShowAll }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
      <Search className="size-6 text-muted" aria-hidden="true" />
      <p className="font-semibold">{restingReview ? "Done for now" : "No sessions match"}</p>
      <p className="text-sm text-muted">
        {restingReview ? "Nothing is waiting for a review decision." : "Try another search or clear the filters."}
      </p>
      <div className="mt-2 flex gap-4 text-sm">
        {changed && (
          <button type="button" onClick={onReset} className="font-semibold text-brand-fg hover:underline">
            Clear filters
          </button>
        )}
        {showAllView && (
          <button type="button" onClick={onShowAll} className="font-semibold text-brand-fg hover:underline">
            All verifications
          </button>
        )}
      </div>
    </div>
  );
}

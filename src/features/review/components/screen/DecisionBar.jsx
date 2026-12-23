import { CircleCheck, CircleX, Flag, RotateCcw } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { cn } from "../../../../lib/utils";

// Sticky bar with the review decisions. `blockedReason` says why the viewer can't decide, if they can't.
export function DecisionBar({ canAct, blockedReason, onDialog, onDemoSave }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 2xl:-mx-10 2xl:px-10">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <p
          className={cn(
            "mr-auto min-w-0 basis-full text-sm 2xl:basis-auto",
            blockedReason ? "text-warning" : "hidden text-muted 2xl:block",
          )}
        >
          {blockedReason ?? "Every decision needs a reason and is saved to the review history."}
        </p>
        {import.meta.env.DEV && canAct && (
          <button
            type="button"
            onClick={onDemoSave}
            className="mr-auto h-9 rounded-full border border-dashed border-line-strong px-3 text-xs font-medium text-muted hover:text-ink 2xl:mr-0"
          >
            Demo: another reviewer saves
          </button>
        )}
        <Button variant="outline" disabled={!canAct} onClick={() => onDialog("escalate")}>
          <Flag className="size-4" aria-hidden="true" />
          Escalate
        </Button>
        <Button variant="outline" disabled={!canAct} onClick={() => onDialog("resubmission")}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Request resubmission
        </Button>
        <Button variant="danger" disabled={!canAct} onClick={() => onDialog("rejected")}>
          <CircleX className="size-4" aria-hidden="true" />
          Reject
        </Button>
        <Button disabled={!canAct} onClick={() => onDialog("approved")}>
          <CircleCheck className="size-4" aria-hidden="true" />
          Approve
        </Button>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { Download, FileScan, Link2, Plus } from "lucide-react";
import { buttonClasses } from "../../../../components/ui/buttonClasses";
import { formatNumber } from "../../../../lib/formatters";

export function ListHeader({ total, access, canExport, selectedCount, onExport, onCreate }) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
      <h1 className="flex items-center gap-2.5 text-lg font-semibold">
        <FileScan className="size-5 text-muted" aria-hidden="true" />
        User verifications
        <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(total)}</span>
      </h1>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <Link
          to="/verifications/users/links"
          className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
        >
          <Link2 className="size-4" aria-hidden="true" />
          Links
        </Link>
        {access.canExport && (
          <button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden="true" />
            Export{selectedCount ? ` (${selectedCount})` : ""}
          </button>
        )}
        {access.canCreate && (
          <button
            type="button"
            onClick={onCreate}
            className={buttonClasses({ size: "sm", className: "h-9 px-4 text-sm" })}
          >
            <Plus className="size-4" aria-hidden="true" />
            New verification
          </button>
        )}
      </div>
    </header>
  );
}

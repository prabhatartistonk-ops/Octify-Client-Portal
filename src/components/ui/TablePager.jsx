import { PAGE_SIZES } from "../../hooks/usePagination";
import { formatNumber } from "../../lib/formatters";
import { cn } from "../../lib/utils";

/*
  The one list footer used across the portal: rows per page, how many are shown, and Previous / Next.
  Takes the object usePagination returns. `note` adds a short line after the count, such as the sort order.
*/
export function TablePager({ pager, note, label = "Pages" }) {
  const { page, pages, pageSize, total, shown, setPage, setPageSize } = pager;
  return (
    <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
      <div className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1">
        <span className="px-2 text-xs">Rows</span>
        {PAGE_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => setPageSize(size)}
            aria-pressed={pageSize === size}
            className={cn(
              "h-7 rounded-full px-2.5 text-xs tabular-nums",
              pageSize === size ? "bg-surface font-semibold text-ink" : "hover:text-ink",
            )}
          >
            {size}
          </button>
        ))}
      </div>
      <span>
        {formatNumber(shown.length)} shown of {formatNumber(total)}
        {note && <> · {note}</>}
      </span>
      {pages > 1 && (
        <nav aria-label={label} className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="rounded-full px-2 py-1 hover:text-ink disabled:opacity-40"
          >
            Previous
          </button>
          <span className="tabular-nums">
            {page}/{pages}
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page === pages}
            className="rounded-full px-2 py-1 hover:text-ink disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </footer>
  );
}

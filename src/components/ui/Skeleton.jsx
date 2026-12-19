import { cn } from "../../lib/utils";

const times = (count) => Array.from({ length: count }, (_, index) => index);

export function Skeleton({ className }) {
  return <span className={cn("block animate-pulse rounded-md bg-surface-muted", className)} aria-hidden="true" />;
}

export function SkeletonLines({ count = 3 }) {
  const widths = ["w-11/12", "w-3/4", "w-2/3", "w-5/6", "w-1/2"];
  return (
    <div className="flex flex-col gap-2">
      {times(count).map((index) => (
        <Skeleton key={index} className={cn("h-3.5", widths[index % widths.length])} />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 5 }) {
  return (
    <div className="flex flex-col gap-3">
      {times(rows).map((row) => (
        <div key={row} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {times(columns).map((col) => (
            <Skeleton key={col} className="h-4" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {times(count).map((index) => (
        <div key={index} className="rounded-xl border border-line bg-surface p-5">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="mt-3 h-7 w-2/3" />
        </div>
      ))}
    </div>
  );
}

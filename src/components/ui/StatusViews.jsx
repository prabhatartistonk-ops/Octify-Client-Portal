import { TriangleAlert } from "lucide-react";
import { Button } from "./Button";
import { SkeletonCards, SkeletonLines, SkeletonTable } from "./Skeleton";

const PRESETS = { lines: SkeletonLines, table: SkeletonTable, cards: SkeletonCards };

// Loading state (PRD 60.6).
export function LoadingView({ label = "Loading…", variant = "lines", ...props }) {
  const Preset = PRESETS[variant] ?? SkeletonLines;
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <Preset {...props} />
    </div>
  );
}

// Error message in plain words, with the request ID for support (PR-416).
export function ErrorBox({ message = "Something went wrong.", requestId, onRetry, retryLabel = "Try again" }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-danger/30 bg-danger-soft p-4 text-danger"
    >
      <div className="flex items-start gap-2">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">{message}</p>
          {requestId && <p className="mt-1 font-mono text-xs opacity-80">Request ID: {requestId}</p>}
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

// Empty state: explain why it is empty and offer the next step (PRD 60.5).
export function EmptyView({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      {Icon && (
        <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand-fg">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      )}
      {title && <h3 className="text-base font-semibold">{title}</h3>}
      {text && <p className="max-w-md text-muted">{text}</p>}
      {action}
    </div>
  );
}

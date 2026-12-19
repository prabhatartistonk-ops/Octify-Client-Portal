import { Clock, RotateCw } from "lucide-react";
import { formatDuration } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";

// "Code expires in 9:41" line under a code input (PR-012, PR-013).
export function CodeExpiry({ secondsLeft, expired }) {
  return (
    <p className={cn("flex items-center gap-1.5 text-xs", expired ? "font-medium text-danger" : "text-muted")}>
      <Clock className="size-3.5" aria-hidden="true" />
      {expired ? "This code has expired. Request a new one." : `Code expires in ${formatDuration(secondsLeft)}`}
    </p>
  );
}

// Resend button with cooldown and limit, driven by useResendCode().
export function ResendCode({ resend, canResend, sending, sent, cooldownRemaining, remainingResends, limitReached }) {
  if (limitReached) {
    return (
      <p className="text-xs text-muted">You've reached the resend limit. Contact support if you still need help.</p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
      <span>Didn't get it?</span>
      {cooldownRemaining > 0 ? (
        <span className="text-muted">Resend in {formatDuration(cooldownRemaining)}</span>
      ) : (
        <button
          type="button"
          onClick={resend}
          disabled={!canResend}
          className="inline-flex items-center gap-1.5 font-semibold text-brand-fg hover:underline disabled:opacity-50"
        >
          <RotateCw className={cn("size-3.5", sending && "animate-spin")} aria-hidden="true" />
          Resend code
        </button>
      )}
      <span className="text-xs text-muted">({remainingResends} left)</span>
      <span className="sr-only" aria-live="polite">
        {sent ? "A new code has been sent." : ""}
      </span>
    </div>
  );
}

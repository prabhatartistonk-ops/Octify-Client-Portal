import { FlaskConical, RotateCcw } from "lucide-react";
import { SelectBase } from "../../../components/ui/Select";
import { STATUS_OPTIONS } from "../data/onboardingConfig";
import { useOnboardingStore } from "../stores/useOnboardingStore";

// Development only: preview every onboarding status without the Admin Portal.
export function DemoStatusSwitcher() {
  const status = useOnboardingStore((state) => state.status);
  const previewStatus = useOnboardingStore((state) => state.previewStatus);
  const resetDemo = useOnboardingStore((state) => state.resetDemo);
  if (!import.meta.env.DEV) return null;
  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-dashed border-line-strong bg-surface-muted/40 p-4 sm:flex-row sm:items-center">
      <p className="flex flex-1 items-center gap-2 text-xs text-muted">
        <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
        Demo only (development builds): preview what the company sees at each status.
      </p>
      <div className="flex gap-2">
        <SelectBase
          aria-label="Preview onboarding status"
          size="sm"
          options={STATUS_OPTIONS}
          value={status}
          onChange={previewStatus}
          className="w-60"
          menuClassName="w-64"
          align="right"
        />
        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </aside>
  );
}

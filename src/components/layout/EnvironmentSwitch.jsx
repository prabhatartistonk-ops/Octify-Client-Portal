import { Lock } from "lucide-react";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { cn } from "../../lib/utils";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";

// Sandbox / Production switch. Production stays locked until onboarding is "Production Active" (PR-023, PR-027).
export function EnvironmentSwitch() {
  const status = useOnboardingStatus();
  const selected = useWorkspaceStore((state) => state.environment);
  const setEnvironment = useWorkspaceStore((state) => state.setEnvironment);
  const productionReady = status === "Production Active";
  const environment = productionReady ? selected : "sandbox";
  const options = [
    { value: "sandbox", label: "Sandbox", disabled: false },
    { value: "production", label: "Production", disabled: !productionReady },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Environment"
      className="inline-flex rounded-full border border-line bg-surface-muted p-0.5"
    >
      {options.map((option) => {
        const active = environment === option.value;
        return (
          <button
            key={option.value}
            role="radio"
            aria-checked={active}
            disabled={option.disabled}
            title={option.disabled ? "Available after your company reaches Production Active" : undefined}
            onClick={() => setEnvironment(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-muted transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:text-muted",
              active && "bg-surface font-semibold text-ink ring-1 ring-line",
            )}
          >
            {option.disabled && <Lock className="size-3" aria-hidden="true" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

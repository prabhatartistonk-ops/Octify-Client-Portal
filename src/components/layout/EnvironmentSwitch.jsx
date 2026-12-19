import { Lock } from "lucide-react";
import { DEMO_COMPANY } from "../../lib/demoData";
import { cn } from "../../lib/utils";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";

// Sandbox / Production switch. Production stays locked until onboarding is "Production Active" (PR-023, PR-027).
export function EnvironmentSwitch() {
  const environment = useWorkspaceStore((state) => state.environment);
  const setEnvironment = useWorkspaceStore((state) => state.setEnvironment);
  const productionReady = DEMO_COMPANY.onboardingStatus === "Production Active";
  const options = [
    { value: "sandbox", label: "Sandbox", disabled: false },
    { value: "production", label: "Production", disabled: !productionReady },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Environment"
      className="inline-flex rounded-lg border border-line bg-surface-muted p-0.5"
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
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-60",
              active && "bg-surface text-ink shadow-card",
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

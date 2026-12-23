import { NumberField } from "../parts";
import { CODE_LIMITS, RETRIES, THRESHOLDS } from "../../../data/workflowsConfig";

// A threshold from the Rules tab, edited here too. Both places change the same value.
export function ThresholdField({ name, hint, config, readOnly, onConfigChange }) {
  const limit = THRESHOLDS[name];
  const value = config.thresholds[name];
  return (
    <NumberField
      label={limit.label}
      unit={limit.unit.trim() || undefined}
      min={limit.min}
      max={limit.max}
      step={limit.step}
      value={value}
      disabled={readOnly}
      error={
        value == null || value < limit.min || value > limit.max
          ? `Between ${limit.min} and ${limit.max}${limit.unit}.`
          : null
      }
      hint={hint ?? `${limit.text} Platform minimum ${limit.min}${limit.unit}.`}
      onChange={(next) => onConfigChange({ ...config, thresholds: { ...config.thresholds, [name]: next } })}
    />
  );
}

// A retry limit from the Retries tab, edited here too.
export function RetryField({ name, label, config, readOnly, onConfigChange }) {
  const limit = RETRIES[name];
  const value = config.retries[name];
  return (
    <NumberField
      label={label ?? `${limit.label} retries`}
      unit="tries"
      min={1}
      max={limit.max}
      value={value}
      disabled={readOnly}
      error={value == null || value < 1 || value > limit.max ? `Between 1 and ${limit.max}.` : null}
      hint={`Up to ${limit.max}. Never unlimited.`}
      onChange={(next) => onConfigChange({ ...config, retries: { ...config.retries, [name]: next } })}
    />
  );
}

export function CodeFields({ settings, set }) {
  return (
    <div className="grid gap-4">
      {Object.entries(CODE_LIMITS).map(([key, limit]) => {
        const value = settings[key];
        return (
          <NumberField
            key={key}
            label={limit.label}
            unit={limit.unit}
            min={limit.min}
            max={limit.max}
            value={value}
            error={
              value == null || value < limit.min || value > limit.max ? `Between ${limit.min} and ${limit.max}.` : null
            }
            onChange={(next) => set({ [key]: next })}
          />
        );
      })}
    </div>
  );
}

export function GoTo({ tab, children, onGoTo }) {
  return (
    <button type="button" onClick={() => onGoTo(tab)} className="font-semibold text-brand-fg hover:underline">
      {children}
    </button>
  );
}

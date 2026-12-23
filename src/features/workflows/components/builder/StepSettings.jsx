import { Lock } from "lucide-react";
import { STEP_LIBRARY, STEP_MODES } from "../../data/workflowsConfig";
import { defaultSettings } from "../../data/workflowsDemo";
import { Segmented } from "./parts";
import { STEP_ICONS } from "./stepIcons";
import { STEP_FIELDS } from "./stepFields";

const MODE_TEXT = {
  Mandatory: "Every customer must complete it. It can't be skipped.",
  Optional: "The customer can skip it.",
  Conditional: "Only shown when a rule on the Rules tab adds it.",
};

/*
  Settings of the selected step (section 8, PR-047, PR-049). Only what the PRD marks as configurable can be
  changed; the rest of the step's behaviour is fixed by the platform and listed under "What the customer gets".
  Thresholds and retries are the same values as on the Rules and Retries tabs.
*/
export function StepSettings({ entry, config, issues, readOnly, onChange, onConfigChange, onGoTo }) {
  const settings = { ...defaultSettings(entry.key), ...entry.settings };
  const set = (patch) => onChange({ ...entry, settings: { ...settings, ...patch } });
  const languages = config.steps.find((item) => item.key === "consent")?.settings.languages ?? ["English"];
  const Fields = STEP_FIELDS[entry.key];

  return (
    <div className="flex flex-col gap-5">
      <StepHeader stepKey={entry.key} />
      <StepIssues issues={issues} />
      <Requirement entry={entry} readOnly={readOnly} onChange={onChange} onGoTo={onGoTo} />

      {Fields && (
        <fieldset disabled={readOnly} className="flex flex-col gap-5 border-t border-line pt-5">
          <legend className="sr-only">Step settings</legend>
          <Fields
            settings={settings}
            set={set}
            config={config}
            languages={languages}
            readOnly={readOnly}
            onGoTo={onGoTo}
            limits={{ config, readOnly, onConfigChange }}
          />
        </fieldset>
      )}
    </div>
  );
}

function StepHeader({ stepKey }) {
  const info = STEP_LIBRARY[stepKey];
  const Icon = STEP_ICONS[stepKey];
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="font-semibold text-ink">{info.label}</h3>
        <p className="text-sm text-muted">{info.text}</p>
      </div>
    </div>
  );
}

function StepIssues({ issues }) {
  if (!issues.length) return null;
  return (
    <ul className="flex flex-col gap-1.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger">
      {issues.map((issue) => (
        <li key={issue.message}>{issue.message}</li>
      ))}
    </ul>
  );
}

function Requirement({ entry, readOnly, onChange, onGoTo }) {
  if (STEP_LIBRARY[entry.key].platform) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Requirement</p>
        <p className="flex items-center gap-2 text-sm text-muted">
          <Lock className="size-4" aria-hidden="true" />
          Mandatory. Required by the platform, so it can't be removed or skipped.
        </p>
      </div>
    );
  }
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">Requirement</p>
      <Segmented
        label="Requirement"
        group={`mode-${entry.key}`}
        options={STEP_MODES.map((mode) => ({ value: mode, label: mode }))}
        value={entry.mode}
        onChange={(mode) => onChange({ ...entry, mode })}
        disabled={readOnly}
      />
      <p className="mt-2 text-xs text-muted">
        {MODE_TEXT[entry.mode]}{" "}
        {entry.mode === "Conditional" && (
          <button type="button" onClick={() => onGoTo("rules")} className="font-semibold text-brand-fg hover:underline">
            Open rules
          </button>
        )}
      </p>
    </div>
  );
}

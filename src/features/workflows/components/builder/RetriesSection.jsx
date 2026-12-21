import { RETRIES, SESSION_LIMITS } from "../../data/workflowsConfig";
import { NumberField, Section, Switch } from "./parts";

/*
  7.10 Retry configuration (PR-054) and session settings (PR-046, PR-064, PR-065).
  Every limit has a platform maximum, so retries are never unlimited.
*/
export function RetriesSection({ config, readOnly, onChange }) {
  const setRetry = (key, value) => onChange({ ...config, retries: { ...config.retries, [key]: value } });
  const setSession = (patch) => onChange({ ...config, session: { ...config.session, ...patch } });
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Section title="Retries" description="How many times a customer can try each step again.">
        <fieldset disabled={readOnly} className="grid gap-5 sm:grid-cols-2">
          {Object.entries(RETRIES).map(([key, info]) => {
            const value = config.retries[key];
            const error =
              value == null || value < 1
                ? "Allow at least 1."
                : value > info.max
                  ? `The platform allows at most ${info.max}.`
                  : null;
            return (
              <NumberField
                key={key}
                label={info.label}
                unit="tries"
                min={1}
                max={info.max}
                value={value}
                error={error}
                hint={`Up to ${info.max}.`}
                onChange={(next) => setRetry(key, next)}
              />
            );
          })}
        </fieldset>
      </Section>
      <Section title="Session" description="How long a link works and when an unfinished session ends.">
        <fieldset disabled={readOnly} className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {Object.entries(SESSION_LIMITS).map(([key, info]) => {
              const value = config.session[key];
              const error =
                value == null || value < info.min || value > info.max ? `Between ${info.min} and ${info.max}.` : null;
              return (
                <NumberField
                  key={key}
                  label={info.label}
                  unit={info.unit}
                  min={info.min}
                  max={info.max}
                  value={value}
                  error={error}
                  hint={`${info.min} to ${info.max} ${info.unit}.`}
                  onChange={(next) => setSession({ [key]: next })}
                />
              );
            })}
          </div>
          <Switch
            label="Let customers resume"
            hint="An unfinished session can be continued, also on another device, while it's still valid."
            checked={config.session.resume}
            onChange={(resume) => setSession({ resume })}
            disabled={readOnly}
          />
          <p className="text-xs text-muted">
            Expired sessions accept nothing new and show the customer a clear message. The session length set when a
            session is created can't be longer than this.
          </p>
        </fieldset>
      </Section>
    </div>
  );
}

import { Input } from "../../../../../components/ui/Input";
import { redirectProblem } from "../../../utils/validate";
import { Section } from "../parts";

export function RedirectSettings({ screens, setScreens, readOnly }) {
  return (
    <Section title="Redirects" description="Where customers go after the completion screen. Optional.">
      <fieldset disabled={readOnly} className="flex flex-col gap-4">
        {[
          ["success", "After a completed verification"],
          ["failure", "In every other case"],
        ].map(([key, label]) => (
          <Input
            key={key}
            label={label}
            type="url"
            inputMode="url"
            placeholder="https://"
            value={screens.redirects[key]}
            onChange={(event) => setScreens({ redirects: { ...screens.redirects, [key]: event.target.value } })}
            error={redirectProblem(screens.redirects[key]) ?? undefined}
          />
        ))}
        <p className="text-xs text-muted">
          Octify adds only the session ID and its status. Personal data is never put in the address.
        </p>
      </fieldset>
    </Section>
  );
}

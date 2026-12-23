import { Textarea } from "../../../../../components/ui/Textarea";
import { Section, Switch } from "../parts";

export function WelcomeSettings({ screens, setScreens, readOnly, minutes, languages, hasOcr }) {
  return (
    <>
      <Section title="Welcome screen" description="Shown first, with your branding.">
        <fieldset disabled={readOnly} className="flex flex-col gap-4">
          <Textarea
            label="Why they're being verified"
            rows={2}
            maxLength={160}
            value={screens.welcome.purpose}
            onChange={(event) => setScreens({ welcome: { ...screens.welcome, purpose: event.target.value } })}
            error={screens.welcome.purpose.trim() ? undefined : "Needed before publishing."}
            required
          />
          <Textarea
            label="What to have ready"
            rows={2}
            maxLength={160}
            value={screens.welcome.instructions}
            onChange={(event) => setScreens({ welcome: { ...screens.welcome, instructions: event.target.value } })}
          />
          <Switch
            label="Show how long it takes"
            hint={`About ${minutes} ${minutes === 1 ? "minute" : "minutes"} for this path, from measured step times.`}
            checked={screens.welcome.showTime}
            onChange={(showTime) => setScreens({ welcome: { ...screens.welcome, showTime } })}
            disabled={readOnly}
          />
          <Switch
            label="Let customers choose a language"
            hint={`Offers ${languages.join(", ")}. Languages are set on the consent step.`}
            checked={screens.languageChoice && languages.length > 1}
            onChange={(languageChoice) => setScreens({ languageChoice })}
            disabled={readOnly || languages.length < 2}
          />
        </fieldset>
      </Section>

      <Section title="Information review">
        <Switch
          label="Let customers check what we read"
          hint={
            hasOcr
              ? "They can point out mistakes. Their changes are saved next to the original values, never over them."
              : "Needs the OCR data extraction step."
          }
          checked={screens.infoReview && hasOcr}
          onChange={(infoReview) => setScreens({ infoReview })}
          disabled={readOnly || !hasOcr}
        />
      </Section>
    </>
  );
}

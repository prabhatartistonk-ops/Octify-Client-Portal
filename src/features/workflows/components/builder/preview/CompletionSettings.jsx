import { Lock } from "lucide-react";
import { Select } from "../../../../../components/ui/Select";
import { Textarea } from "../../../../../components/ui/Textarea";
import { COMPLETION_STATES, REQUIRED_SCREEN_TEXT } from "../../../data/workflowsConfig";
import { Section, Switch } from "../parts";

export function CompletionSettings({
  screens,
  setScreens,
  readOnly,
  ending,
  onEndingChange,
  videoStep,
  bookingOffered,
}) {
  return (
    <Section title="Completion messages" description="Your message is shown above the text the platform always adds.">
      <fieldset disabled={readOnly} className="flex flex-col gap-4">
        <Select
          label="Screen"
          name="completionState"
          options={Object.entries(COMPLETION_STATES).map(([value, info]) => ({ value, label: info.label }))}
          value={ending}
          onChange={onEndingChange}
        />
        <Textarea
          label="Your message"
          rows={2}
          maxLength={200}
          value={screens.completion[ending]}
          onChange={(event) => setScreens({ completion: { ...screens.completion, [ending]: event.target.value } })}
          hint="Don't mention internal checks or rules."
        />
        <p className="flex items-start gap-2 rounded-lg bg-surface-muted/60 px-3 py-2 text-xs text-muted">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Always shown: {REQUIRED_SCREEN_TEXT[ending]}
        </p>
        {videoStep && (
          <Switch
            label="Offer a video call when unsuccessful"
            hint={
              bookingOffered
                ? "Shows a booking button on the Unsuccessful screen."
                : "Turn on fallback on the Video KYC step first."
            }
            checked={screens.bookingPrompt && bookingOffered}
            onChange={(bookingPrompt) => setScreens({ bookingPrompt })}
            disabled={readOnly || !bookingOffered}
          />
        )}
      </fieldset>
    </Section>
  );
}

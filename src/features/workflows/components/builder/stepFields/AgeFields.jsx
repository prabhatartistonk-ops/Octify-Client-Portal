import { Select } from "../../../../../components/ui/Select";
import { STEP_LIMITS } from "../../../data/workflowsConfig";
import { FixedRules, NumberField } from "../parts";

export function AgeFields({ settings, set }) {
  const range = STEP_LIMITS.age;
  return (
    <>
      <NumberField
        label="Minimum age"
        unit="years"
        min={range.minimumAge.min}
        max={range.minimumAge.max}
        value={settings.minimumAge}
        onChange={(minimumAge) => set({ minimumAge })}
      />
      <NumberField
        label="Difference allowed"
        unit="years"
        min={range.allowedGap.min}
        max={range.allowedGap.max}
        value={settings.allowedGap}
        onChange={(allowedGap) => set({ allowedGap })}
        hint="Between the estimate and the age on the document."
      />
      <Select
        label="When the difference is larger"
        name="ageGap"
        options={[
          { value: "review", label: "Send to manual review" },
          { value: "document", label: "Ask for another identity document" },
        ]}
        value={settings.onGap}
        onChange={(onGap) => set({ onGap })}
      />
      <FixedRules
        title="Good to know"
        items={[
          "Estimated from the selfie and compared with the date of birth on the document",
          "Always labelled as an estimate. It never replaces the date of birth or proves legal age",
        ]}
      />
    </>
  );
}

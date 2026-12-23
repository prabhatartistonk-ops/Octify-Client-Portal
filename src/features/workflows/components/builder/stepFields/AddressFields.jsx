import { ADDRESS_DOCUMENTS, STEP_LIMITS } from "../../../data/workflowsConfig";
import { CheckGroup, FixedRules, NumberField, Switch } from "../parts";

export function AddressFields({ settings, set, readOnly }) {
  const range = STEP_LIMITS.address;
  return (
    <>
      <CheckGroup
        label="Accepted documents"
        options={ADDRESS_DOCUMENTS}
        values={settings.documents}
        onChange={(documents) => set({ documents })}
        columns={1}
      />
      <NumberField
        label="Document issued within"
        unit="months"
        min={range.maxAgeMonths.min}
        max={range.maxAgeMonths.max}
        value={settings.maxAgeMonths}
        onChange={(maxAgeMonths) => set({ maxAgeMonths })}
      />
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">How customers send it</p>
        <Switch
          label="Camera capture"
          checked={settings.capture}
          onChange={(capture) => set({ capture })}
          disabled={readOnly}
        />
        <Switch
          label="File upload"
          hint="PDF or photo. Allowed here because these aren't identity documents."
          checked={settings.upload}
          onChange={(upload) => set({ upload })}
          disabled={readOnly}
        />
      </div>
      <FixedRules
        title="How it's checked"
        items={[
          "Reads the name, address, date, issuer and document type",
          "Name matching allows formatting differences and flags real mismatches",
          "Address matching follows the country's address format",
          "Quality, type, date, edits and missing details are checked",
          "An uncertain result is never shown as confirmed residency",
        ]}
      />
    </>
  );
}

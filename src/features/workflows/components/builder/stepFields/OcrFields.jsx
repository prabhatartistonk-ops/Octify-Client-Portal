import { Select } from "../../../../../components/ui/Select";
import { OCR_FIELDS } from "../../../data/workflowsConfig";
import { CheckGroup, FixedRules } from "../parts";
import { ThresholdField } from "./shared";

export function OcrFields({ settings, set, limits }) {
  return (
    <>
      <CheckGroup
        label="Required fields"
        options={OCR_FIELDS}
        values={settings.required}
        onChange={(required) =>
          set({ required, optional: settings.optional.filter((item) => !required.includes(item)) })
        }
        columns={1}
      />
      <CheckGroup
        label="Optional fields"
        options={OCR_FIELDS.filter((field) => !settings.required.includes(field))}
        values={settings.optional}
        onChange={(optional) => set({ optional })}
        columns={1}
      />
      <p className="text-xs text-muted">Collect only the fields you need for this purpose.</p>
      <ThresholdField name="ocrConfidence" {...limits} />
      <Select
        label="When OCR can't read the document"
        name="ocrFailure"
        options={[
          { value: "recapture", label: "Ask the customer to capture it again" },
          { value: "review", label: "Send to manual review" },
        ]}
        value={settings.onFailure}
        onChange={(onFailure) => set({ onFailure })}
        hint="OCR never fills in data it couldn't read."
      />
      <FixedRules
        title="Checks on the extracted data"
        items={[
          "Date and number formats, required fields, expiry and dates that make sense",
          "Country rules and MRZ check digits",
          "Differences between the front and back are flagged",
          "Original values are kept. Reviewers' corrections need a reason and are recorded",
        ]}
      />
    </>
  );
}

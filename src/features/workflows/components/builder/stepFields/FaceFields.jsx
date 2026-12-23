import { Select } from "../../../../../components/ui/Select";
import { FixedRules } from "../parts";
import { RetryField, ThresholdField } from "./shared";

export function FaceFields({ settings, set, config, limits }) {
  const keys = config.steps.map((item) => item.key);
  return (
    <>
      <Select
        label="Compare the live face with"
        name="faceReference"
        options={[
          { value: "document", label: "Photo on the identity document" },
          {
            value: "government",
            label: "Photo from the government record",
            description: keys.includes("government")
              ? "Where the source provides one"
              : "Add the Government database step first",
            disabled: !keys.includes("government"),
          },
        ]}
        value={settings.reference}
        onChange={(reference) => set({ reference })}
      />
      <ThresholdField
        name="faceMatch"
        hint="Can't go below the platform minimum of 0.7. The score is a model result, not a probability."
        {...limits}
      />
      <RetryField name="face" {...limits} />
      <Select
        label="If an image isn't usable"
        name="faceUnsuitable"
        options={[
          { value: "recapture", label: "Ask the customer for a new selfie" },
          { value: "review", label: "Send to manual review" },
        ]}
        value={settings.unsuitable}
        onChange={(unsuitable) => set({ unsuitable })}
      />
      <FixedRules
        title="Possible outcomes"
        items={[
          "Match, No Match, Uncertain, Unable to Process or Manual Review Required",
          "What each leads to is set on the Rules tab",
          "Reviewers see faces only if their role allows it, and every view is recorded",
        ]}
      />
    </>
  );
}

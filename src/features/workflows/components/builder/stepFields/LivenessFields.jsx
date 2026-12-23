import { Select } from "../../../../../components/ui/Select";
import { LIVENESS_ACTIONS } from "../../../data/workflowsConfig";
import { CheckGroup, FixedRules } from "../parts";
import { RetryField, ThresholdField } from "./shared";

export function LivenessFields({ settings, set, limits }) {
  return (
    <>
      <Select
        label="Method"
        name="livenessMethod"
        options={[
          { value: "Active", label: "Active", description: "The customer follows simple actions" },
          { value: "Passive", label: "Passive", description: "Checked from a short selfie, no actions" },
        ]}
        value={settings.method}
        onChange={(method) =>
          set({
            method,
            actions: method === "Passive" ? [] : settings.actions.length ? settings.actions : ["Blink"],
          })
        }
        hint="Passive liveness is used where available for the customer's device."
      />
      {settings.method === "Active" && (
        <CheckGroup
          label="Actions"
          options={LIVENESS_ACTIONS}
          values={settings.actions}
          onChange={(actions) => set({ actions })}
        />
      )}
      {settings.method === "Active" && (
        <Select
          label="If the customer can't do these actions"
          name="livenessAlternative"
          options={[
            { value: "passive", label: "Offer passive liveness instead" },
            { value: "review", label: "Send to manual review" },
          ]}
          value={settings.alternative}
          onChange={(alternative) => set({ alternative })}
        />
      )}
      <ThresholdField name="livenessConfidence" {...limits} />
      <RetryField name="liveness" {...limits} />
      <FixedRules
        title="What's checked"
        items={[
          "Live camera only. No gallery uploads",
          "Face quality: light, position, size and obstruction",
          "Photos, screens, videos, masks, edited media and deepfakes",
          "Virtual cameras and injected media, where supported",
          "Customers can retry for light, position or camera problems",
        ]}
      />
    </>
  );
}

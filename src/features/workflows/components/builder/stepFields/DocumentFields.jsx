import { Select } from "../../../../../components/ui/Select";
import { FixedRules, Switch } from "../parts";
import { GoTo, RetryField, ThresholdField } from "./shared";

export function DocumentFields({ settings, set, readOnly, onGoTo, limits }) {
  return (
    <>
      <p className="text-sm text-ink-soft">
        Accepted documents and versions are set on{" "}
        <GoTo tab="countries" onGoTo={onGoTo}>
          Countries and documents
        </GoTo>
        . Required sides follow each document's rules.
      </p>
      <Switch
        label="Automatic capture"
        hint="Takes the photo as soon as the document is sharp and fully in view."
        checked={settings.autoCapture}
        onChange={(autoCapture) => set({ autoCapture })}
        disabled={readOnly}
      />
      <Switch
        label="Let customers take the photo themselves"
        hint="A manual capture button, shown only if automatic capture doesn't work."
        checked={settings.manualFallback}
        onChange={(manualFallback) => set({ manualFallback })}
        disabled={readOnly || !settings.autoCapture}
      />
      <RetryField name="document" label="Capture retries" {...limits} />
      <Select
        label="When the document has expired"
        name="expired"
        options={[
          { value: "reject", label: "Reject the verification" },
          { value: "review", label: "Send to manual review" },
        ]}
        value={settings.expired}
        onChange={(expired) => set({ expired })}
        hint="Expired documents are never approved automatically."
      />
      <ThresholdField
        name="documentValidityDays"
        hint="The document must stay valid at least this long. Country rules and platform policy also apply."
        {...limits}
      />
      <FixedRules
        title="What the customer gets"
        items={[
          "Live camera only. Gallery uploads are blocked",
          "Guidance for alignment, edges, front and back, light and distance",
          "Checks for blur, poor light, glare, cropping, missing corners, orientation, low resolution, obstruction and movement",
          "A warning if the document type or side is wrong, repeated or missing",
          "Clear feedback with Retake and Continue",
        ]}
      />
      <FixedRules
        title="Authenticity checks"
        items={[
          "Layout, text, fonts, number format, dates and photo",
          "Security features where the document supports them",
          "Screen, printed copy and tampering detection. These lower risk but are never guaranteed",
          "If something looks suspicious the customer can still finish; your decision rules then apply and they aren't told what was found",
        ]}
      />
    </>
  );
}

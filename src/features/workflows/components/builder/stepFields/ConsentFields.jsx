import { Select } from "../../../../../components/ui/Select";
import { CONSENT_NOTICES, LANGUAGES } from "../../../data/workflowsConfig";
import { CheckGroup, FixedRules } from "../parts";

export function ConsentFields({ settings, set }) {
  return (
    <>
      <Select
        label="Privacy notice"
        name="notice"
        options={CONSENT_NOTICES.map((value) => ({ value, label: value }))}
        value={settings.notice}
        onChange={(notice) => set({ notice })}
        hint="Customers accept this before anything is captured. Their acceptance is recorded."
      />
      <CheckGroup
        label="Languages offered"
        options={LANGUAGES}
        values={settings.languages}
        onChange={(next) => set({ languages: next })}
      />
      <FixedRules
        title="What the customer gets"
        items={[
          "What is collected and why, including biometric data",
          "How long data is kept, where it's stored and their privacy rights",
          "Nothing that needs consent starts until they agree",
        ]}
      />
    </>
  );
}

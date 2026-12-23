import { Select } from "../../../../../components/ui/Select";
import { FixedRules } from "../parts";
import { RISK_HANDLING } from "./options";
import { CodeFields, RetryField } from "./shared";

export function EmailFields({ settings, set, limits }) {
  return (
    <>
      <Select
        label="How the address is confirmed"
        name="emailMethod"
        options={[
          { value: "One-time code", label: "One-time code" },
          { value: "Magic link", label: "Secure link in the email" },
        ]}
        value={settings.method}
        onChange={(method) => set({ method })}
      />
      <CodeFields settings={settings} set={set} />
      <RetryField name="email" label="Wrong codes allowed" {...limits} />
      <Select
        label="Disposable email addresses"
        name="disposable"
        options={RISK_HANDLING}
        value={settings.disposable}
        onChange={(disposable) => set({ disposable })}
      />
      <FixedRules
        title="Good to know"
        items={[
          "The format is checked before a code is sent",
          "Codes are single use and never appear in logs",
          "This proves the customer controls the address, not who they are",
        ]}
      />
    </>
  );
}

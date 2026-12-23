import { Select } from "../../../../../components/ui/Select";
import { FixedRules } from "../parts";
import { RISK_HANDLING } from "./options";
import { CodeFields, RetryField } from "./shared";

export function PhoneFields({ settings, set, limits }) {
  return (
    <>
      <Select
        label="How the code is sent"
        name="phoneChannel"
        options={[
          { value: "SMS", label: "SMS" },
          {
            value: "Approved app",
            label: "Other approved channel",
            description: "Where approved for the customer's country",
          },
        ]}
        value={settings.channel}
        onChange={(channel) => set({ channel })}
      />
      <CodeFields settings={settings} set={set} />
      <RetryField name="phone" label="Wrong codes allowed" {...limits} />
      <Select
        label="Virtual or temporary numbers"
        name="virtual"
        options={RISK_HANDLING}
        value={settings.virtual}
        onChange={(virtual) => set({ virtual })}
      />
      <FixedRules
        title="Good to know"
        items={[
          "Collected with a country code; code, format, destination and length are checked",
          "Codes are temporary and single use",
          "This proves the customer controls the number, not who they are",
        ]}
      />
    </>
  );
}

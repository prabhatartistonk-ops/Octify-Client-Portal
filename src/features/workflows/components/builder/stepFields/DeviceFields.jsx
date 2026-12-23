import { DEVICE_SIGNALS } from "../../../data/workflowsConfig";
import { CheckGroup, FixedRules } from "../parts";

export function DeviceFields({ settings, set }) {
  return (
    <>
      <CheckGroup
        label="Signals that count toward the risk score"
        options={DEVICE_SIGNALS}
        values={settings.signals}
        onChange={(signals) => set({ signals })}
        columns={1}
      />
      <FixedRules
        title="How results are shown"
        items={[
          "Device, browser, app or SDK and screen, where permitted",
          "IP, approximate location, provider, network type and reputation",
          "Each signal has a reason, split into confirmed, estimated, possibly suspicious and not available",
          "A VPN, a shared device or a different location alone is never proof of fraud",
        ]}
      />
    </>
  );
}

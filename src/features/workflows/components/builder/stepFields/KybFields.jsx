import { Link } from "react-router-dom";
import { CheckGroup, Switch } from "../parts";

export function KybFields({ settings, set, readOnly }) {
  return (
    <>
      <CheckGroup
        label="Business details to collect"
        options={[
          "Registered name",
          "Registration number",
          "Jurisdiction",
          "Registered address",
          "Date of incorporation",
        ]}
        values={settings.fields}
        onChange={(fields) => set({ fields })}
      />
      <Switch
        label="Trace owners through other companies"
        checked={settings.ownershipChecks}
        onChange={(ownershipChecks) => set({ ownershipChecks })}
        disabled={readOnly}
      />
      <Switch
        label="Check each representative's authority"
        hint="Checked separately from their identity."
        checked
        onChange={() => {}}
        disabled
      />
      <p className="text-xs text-muted">
        Cases appear in{" "}
        <Link to="/verifications/business" className="font-semibold text-brand-fg hover:underline">
          Business verifications
        </Link>
        .
      </p>
    </>
  );
}

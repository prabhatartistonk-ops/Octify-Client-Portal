import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { COUNTRY_OPTIONS } from "../../../lib/countries";

export function AddressFields({ prefix, value, onChange, errors }) {
  const set = (key) => (next) => onChange({ ...value, [key]: next });
  const text = (key) => (event) => set(key)(event.target.value);
  const error = (key) => errors[`${prefix}.${key}`];
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          label="Street address"
          name={`${prefix}.line1`}
          autoComplete="address-line1"
          value={value.line1}
          onChange={text("line1")}
          error={error("line1")}
          required
        />
      </div>
      <div className="sm:col-span-2">
        <Input
          label="Address line 2"
          name={`${prefix}.line2`}
          autoComplete="address-line2"
          value={value.line2}
          onChange={text("line2")}
          hint="Building, floor or suite (optional)"
        />
      </div>
      <Input
        label="City"
        name={`${prefix}.city`}
        autoComplete="address-level2"
        value={value.city}
        onChange={text("city")}
        error={error("city")}
        required
      />
      <Input
        label="State / region"
        name={`${prefix}.region`}
        autoComplete="address-level1"
        value={value.region}
        onChange={text("region")}
      />
      <Input
        label="Postal code"
        name={`${prefix}.postalCode`}
        autoComplete="postal-code"
        value={value.postalCode}
        onChange={text("postalCode")}
        error={error("postalCode")}
        required
      />
      <Select
        label="Country"
        name={`${prefix}.country`}
        options={COUNTRY_OPTIONS}
        searchable
        searchPlaceholder="Search countries"
        placeholder="Choose country"
        value={value.country}
        onChange={set("country")}
        error={error("country")}
        required
      />
    </div>
  );
}

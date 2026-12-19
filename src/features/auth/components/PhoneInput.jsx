import { useId } from "react";
import { Field } from "../../../components/ui/Input";
import { SelectBase } from "../../../components/ui/Select";
import { describedBy, fieldClass } from "../../../components/ui/fieldStyles";
import { DIAL_CODE_OPTIONS } from "../../../lib/countries";

// Country dial code + number in one field (PR-013: international country codes).
export function PhoneInput({
  label = "Phone number",
  countryCode,
  onCountryChange,
  error,
  hint,
  required,
  ...inputProps
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      <div className="flex gap-2">
        <SelectBase
          id={`${id}-code`}
          aria-label="Country code"
          options={DIAL_CODE_OPTIONS}
          value={countryCode}
          onChange={onCountryChange}
          searchable
          searchPlaceholder="Search countries"
          className="w-32 shrink-0"
          menuClassName="w-72"
        />
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy(id, { error, hint })}
          className={fieldClass}
          {...inputProps}
        />
      </div>
    </Field>
  );
}

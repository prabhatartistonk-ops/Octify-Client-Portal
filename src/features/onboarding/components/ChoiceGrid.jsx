import { Checkbox } from "../../../components/ui/Checkbox";
import { cn } from "../../../lib/utils";

// Multi-choice checkboxes as one labelled group. value: array of chosen option values.
export function ChoiceGrid({ legend, hint, error, required, name, options, value, onChange, columns = 3 }) {
  const toggle = (option, checked) => onChange(checked ? [...value, option] : value.filter((item) => item !== option));
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="text-sm font-medium text-ink">
        {legend}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </legend>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      <div
        className={cn(
          "mt-3 grid gap-3 sm:grid-cols-2",
          columns === 3 && "lg:grid-cols-3",
          columns === 4 && "lg:grid-cols-4",
        )}
      >
        {options.map((option, index) => (
          <Checkbox
            key={option.value}
            name={index === 0 ? name : `${name}-${option.value}`}
            checked={value.includes(option.value)}
            onChange={(event) => toggle(option.value, event.target.checked)}
            label={option.label}
          />
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

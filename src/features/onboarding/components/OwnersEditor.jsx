import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { COUNTRY_OPTIONS } from "../../../lib/countries";
import { OWNER_TYPE_OPTIONS } from "../data/onboardingConfig";

const newOwner = () => ({
  id: `own_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  type: "person",
  name: "",
  country: "",
  share: "",
});

// People or companies that own 25% or more of the business (PR-024, where required).
export function OwnersEditor({ owners, noMajorOwner, onChange, errors, disabled }) {
  const update = (id, changes) =>
    onChange({ owners: owners.map((owner) => (owner.id === id ? { ...owner, ...changes } : owner)) });
  const total = owners.reduce((sum, owner) => sum + (Number(owner.share) || 0), 0);

  return (
    <div className="flex flex-col gap-4">
      {owners.length > 0 && (
        <ul className="flex flex-col gap-3">
          {owners.map((owner, index) => (
            <li key={owner.id} className="rounded-xl border border-line bg-surface-muted/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">Owner {index + 1}</p>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => onChange({ owners: owners.filter((item) => item.id !== owner.id) })}
                    aria-label={`Remove owner ${index + 1}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[9rem_1fr_1fr_8rem]">
                <Select
                  label="Type"
                  name={`owner.${owner.id}.type`}
                  options={OWNER_TYPE_OPTIONS}
                  value={owner.type}
                  onChange={(type) => update(owner.id, { type })}
                />
                <Input
                  label={owner.type === "company" ? "Company name" : "Full name"}
                  name={`owner.${owner.id}.name`}
                  value={owner.name}
                  onChange={(event) => update(owner.id, { name: event.target.value })}
                  error={errors[`owner.${owner.id}.name`]}
                  required
                />
                <Select
                  label={owner.type === "company" ? "Country of registration" : "Nationality"}
                  name={`owner.${owner.id}.country`}
                  options={COUNTRY_OPTIONS}
                  searchable
                  placeholder="Choose"
                  value={owner.country}
                  onChange={(country) => update(owner.id, { country })}
                  error={errors[`owner.${owner.id}.country`]}
                  required
                />
                <Input
                  label="Ownership"
                  name={`owner.${owner.id}.share`}
                  inputMode="decimal"
                  value={owner.share}
                  onChange={(event) => update(owner.id, { share: event.target.value.replace(/[^\d.]/g, "") })}
                  endAdornment={<span className="pr-2 text-sm text-muted">%</span>}
                  error={errors[`owner.${owner.id}.share`]}
                  required
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!disabled && !noMajorOwner && (
          <Button
            variant="outline"
            size="sm"
            name="owners"
            onClick={() => onChange({ owners: [...owners, newOwner()] })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add owner
          </Button>
        )}
        {owners.length > 0 && <p className="text-xs text-muted tabular-nums">Total listed: {total}%</p>}
      </div>

      {owners.length === 0 && (
        <Checkbox
          name={noMajorOwner ? "owners" : "noMajorOwner"}
          checked={noMajorOwner}
          onChange={(event) => onChange({ noMajorOwner: event.target.checked })}
          label="No person or company owns 25% or more of this business"
        />
      )}
      {errors.owners && <p className="text-xs font-medium text-danger">{errors.owners}</p>}
    </div>
  );
}

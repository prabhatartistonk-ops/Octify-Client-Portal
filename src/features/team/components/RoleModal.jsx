import { useState } from "react";
import { Lock } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { BASE_ROLES, DEFAULT_ROLES, PERMISSION_GROUPS, PERMISSIONS } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";

// 13.5 Create or change a custom role (PR-038). It can never hold more than the person making it.
export function RoleModal({ role, onClose, onSaved }) {
  const { userId, permissions: mine } = useTeamContext();
  const roles = useTeamStore((state) => state.roles);
  const saveRole = useTeamStore((state) => state.saveRole);
  const [values, setValues] = useState(
    role ?? { name: "", base: "Reviewer", description: "", permissions: [...DEFAULT_ROLES.Reviewer.permissions] },
  );
  const [submitted, setSubmitted] = useState(false);

  const name = values.name.trim();
  const errors = {
    name: !name
      ? "Give the role a name."
      : [...Object.keys(DEFAULT_ROLES), ...roles.filter((item) => item.id !== role?.id).map((item) => item.name)].some(
            (item) => item.toLowerCase() === name.toLowerCase(),
          )
        ? "A role with this name already exists."
        : "",
    permissions: !values.permissions.length
      ? "Pick at least one action."
      : values.permissions.some((key) =>
            ["viewDocuments", "viewBiometrics", "approve", "reject", "resubmission", "export"].includes(key),
          ) && !values.permissions.includes("viewRecords")
        ? "Add View verification records. The other verification actions need it."
        : "",
  };
  const valid = !errors.name && !errors.permissions;

  const toggle = (key) =>
    setValues((current) => ({
      ...current,
      permissions: current.permissions.includes(key)
        ? current.permissions.filter((item) => item !== key)
        : [...current.permissions, key],
    }));

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) return;
    saveRole({ ...values, name, permissions: values.permissions.filter((key) => mine.includes(key)) }, userId);
    onSaved(name);
  }

  return (
    <Modal
      title={role ? "Change custom role" : "Create a custom role"}
      description="Pick exactly what this role can do. People with it see only the menu items for those actions."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="role-form">
            {role ? "Save role" : "Create role"}
          </Button>
        </>
      }
    >
      <form id="role-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Role name"
            required
            maxLength={40}
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
            error={submitted ? errors.name : ""}
          />
          <Select
            label="Starts from"
            hint="Decides which menu items people with this role see."
            options={BASE_ROLES.map((item) => ({ value: item, label: item }))}
            value={values.base}
            onChange={(base) =>
              setValues((current) => ({
                ...current,
                base,
                permissions: role
                  ? current.permissions
                  : DEFAULT_ROLES[base].permissions.filter((key) => mine.includes(key)),
              }))
            }
            menuClassName="w-full"
          />
        </div>
        <Textarea
          label="What it's for"
          maxLength={160}
          rows={2}
          value={values.description}
          onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
        />

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Actions</p>
            <p className="text-xs text-muted">
              Viewing records doesn't include identity documents or biometric information. Tick those separately.
            </p>
          </div>
          {PERMISSION_GROUPS.map((group) => (
            <fieldset key={group}>
              <legend className="text-xs font-semibold tracking-wide text-muted uppercase">{group}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {PERMISSIONS.filter((item) => item.group === group).map((item) => {
                  const allowed = mine.includes(item.key);
                  return (
                    <div key={item.key} className="flex items-center gap-2">
                      <Checkbox
                        label={item.label}
                        checked={allowed && values.permissions.includes(item.key)}
                        disabled={!allowed}
                        onChange={() => toggle(item.key)}
                        className={allowed ? "" : "opacity-50"}
                      />
                      {!allowed && (
                        <Lock className="size-3.5 text-muted" aria-label="You don't have this action yourself" />
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
          {submitted && errors.permissions && <p className="text-xs font-medium text-danger">{errors.permissions}</p>}
          {PERMISSIONS.some((item) => !mine.includes(item.key)) && (
            <Alert tone="info">
              Locked actions are ones you don't have yourself. A role you create can't give more access than you have.
            </Alert>
          )}
        </div>
      </form>
    </Modal>
  );
}

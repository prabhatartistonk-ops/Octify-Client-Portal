import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { LIST_TYPES } from "../data/fraudConfig";
import { useFraudStore } from "../stores/useFraudStore";
import { listValueError } from "../utils/fraud";

const toDateInput = (iso) => (iso ? iso.slice(0, 10) : "");
const today = () => new Date().toISOString().slice(0, 10);

/*
  Add or change a blocklist or allowlist entry (PR-179, PR-180): type, value, reason and an optional expiry.
  The type can't change once saved, so the audit trail stays readable.
*/
export function EntryModal({ list, entry, onClose }) {
  const items = useFraudStore((state) => state.lists[list]);
  const saveEntry = useFraudStore((state) => state.saveEntry);
  const [values, setValues] = useState({
    type: entry?.type ?? "document",
    value: entry?.value ?? "",
    reason: entry?.reason ?? "",
    expires: toDateInput(entry?.expiresAt),
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const name = list === "block" ? "blocklist" : "allowlist";
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };

  const save = () => {
    const next = {};
    const valueError = listValueError(values.type, values.value, items, entry?.id);
    if (valueError) next.value = valueError;
    if (values.reason.trim().length < 5) next.reason = "Say why this entry is needed.";
    if (values.expires && values.expires <= today()) next.expires = "Choose a date after today.";
    if (Object.keys(next).length) return setErrors(next);
    setBusy(true);
    setTimeout(() => {
      saveEntry(
        list,
        {
          ...(entry ?? {}),
          type: values.type,
          value: values.value.trim(),
          reason: values.reason.trim(),
          expiresAt: values.expires ? new Date(`${values.expires}T23:59:59`).toISOString() : null,
        },
        LIST_TYPES[values.type].label.toLowerCase(),
      );
      onClose();
    }, 400);
  };

  return (
    <Modal
      title={entry ? "Edit entry" : `Add to ${name}`}
      description={
        list === "block"
          ? "Sessions with this detail get a blocklist flag. Your fraud rules decide what happens next."
          : "Your fraud rules skip sessions with this detail. Platform security, privacy and legal checks still run."
      }
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} loading={busy}>
            {entry ? "Save changes" : "Add entry"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Select
          label="Type"
          options={Object.entries(LIST_TYPES).map(([value, info]) => ({ value, label: info.label }))}
          value={values.type}
          onChange={(type) => set({ type })}
          disabled={Boolean(entry)}
          hint={entry ? "The type can't be changed. Expire this entry and add a new one instead." : undefined}
        />
        <Input
          label={LIST_TYPES[values.type].label}
          value={values.value}
          placeholder={LIST_TYPES[values.type].placeholder}
          onChange={(event) => set({ value: event.target.value })}
          error={errors.value}
          className="font-mono"
          required
        />
        <Textarea
          label="Reason"
          rows={2}
          maxLength={160}
          value={values.reason}
          onChange={(event) => set({ reason: event.target.value })}
          error={errors.reason}
          required
        />
        <Input
          label="Expires on"
          type="date"
          min={today()}
          value={values.expires}
          onChange={(event) => set({ expires: event.target.value })}
          error={errors.expires}
          hint="Optional. Leave empty to keep it until someone expires it."
        />
      </div>
    </Modal>
  );
}

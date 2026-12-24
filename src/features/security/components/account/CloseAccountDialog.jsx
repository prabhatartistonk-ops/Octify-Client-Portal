import { useState } from "react";
import { Button } from "../../../../components/ui/Button";
import { Input } from "../../../../components/ui/Input";
import { Modal } from "../../../../components/ui/Modal";
import { Select } from "../../../../components/ui/Select";
import { Textarea } from "../../../../components/ui/Textarea";
import { CLOSURE_REASONS } from "../../data/accountConfig";
import { NOTICE_DAYS } from "../../data/accountTiming";

export function CloseAccountDialog({ companyName, onClose, onSubmit }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = reason && (reason !== "Other" || note.trim().length >= 5) && typed.trim() === companyName;

  function submit() {
    setBusy(true);
    setTimeout(() => onSubmit({ reason, note: note.trim() }), 500);
  }

  return (
    <Modal
      title="Ask to close the account"
      description={`A second Admin must approve. The account then closes after ${NOTICE_DAYS} days.`}
      size="md"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" disabled={!ready} loading={busy} onClick={submit}>
            Send for approval
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Why are you closing the account?"
          required
          value={reason}
          placeholder="Choose a reason"
          onChange={setReason}
          options={[
            { value: "", label: "Choose a reason" },
            ...CLOSURE_REASONS.map((item) => ({ value: item, label: item })),
          ]}
        />
        <Textarea
          label={reason === "Other" ? "Tell us more" : "Anything else (optional)"}
          required={reason === "Other"}
          maxLength={500}
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <Input
          label={`Type ${companyName} to confirm`}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
        />
      </div>
    </Modal>
  );
}

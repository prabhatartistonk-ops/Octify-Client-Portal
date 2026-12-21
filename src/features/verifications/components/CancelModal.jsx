import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { verificationsMockService } from "../data/verificationsMockService";

const REASONS = [
  { value: "Customer asked to stop", label: "Customer asked to stop" },
  { value: "Created by mistake", label: "Created by mistake" },
  { value: "Wrong workflow", label: "Wrong workflow" },
  { value: "Duplicate session", label: "Duplicate session" },
  { value: "other", label: "Other" },
];

// 5.6 Cancel a session (PR-067). The reason and time are recorded.
export function CancelModal({ record, onClose, onCancelled }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const cancel = useAsyncAction(verificationsMockService.cancelSession);

  async function confirm() {
    const text = reason === "other" ? details.trim() : reason;
    if (!text) {
      setError(reason === "other" ? "Describe the reason." : "Choose a reason.");
      return;
    }
    const result = await cancel.run(record.id);
    if (result.ok) onCancelled(text);
  }

  return (
    <Modal
      title="Cancel this session?"
      description={`${record.id} · ${record.ref ?? "No customer reference"}`}
      onClose={() => !cancel.loading && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={cancel.loading}>
            Keep session
          </Button>
          <Button variant="danger" loading={cancel.loading} onClick={confirm}>
            Cancel session
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Alert tone="warning">
          The customer can't submit anything after this, and the link stops working. This can't be undone.
        </Alert>
        {cancel.error && <Alert tone="danger">The session couldn't be cancelled. Please try again.</Alert>}
        <Select
          label="Reason"
          name="cancelReason"
          placeholder="Choose a reason"
          options={REASONS}
          value={reason}
          onChange={(value) => {
            setReason(value);
            setError("");
          }}
          error={reason !== "other" ? error : ""}
          required
        />
        {reason === "other" && (
          <Textarea
            label="Describe the reason"
            name="cancelDetails"
            rows={3}
            maxLength={200}
            value={details}
            onChange={(event) => {
              setDetails(event.target.value);
              setError("");
            }}
            error={error}
            required
          />
        )}
      </div>
    </Modal>
  );
}

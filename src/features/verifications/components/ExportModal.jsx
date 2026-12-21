import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { DEMO_USER } from "../../../lib/demoData";
import { EXPORT_DELIVERY, EXPORT_FIELDS } from "../data/verificationsConfig";
import { verificationsMockService } from "../data/verificationsMockService";
import { useVerificationsStore } from "../stores/useVerificationsStore";

/*
  5.9 Export verification data (PR-202). Only permitted fields can be chosen.
  Sensitive fields need a second approver (maker-checker, PR-040). Every export is audited.
*/
export function ExportModal({
  scope,
  count,
  access,
  onClose,
  title = "Export verification data",
  fieldList = EXPORT_FIELDS,
  isAllowed,
}) {
  const addExport = useVerificationsStore((state) => state.addExport);
  const [fields, setFields] = useState(["summary", "results"]);
  const [delivery, setDelivery] = useState("link");
  const [done, setDone] = useState(null);
  const request = useAsyncAction(verificationsMockService.requestExport);

  const allowed = (field) =>
    !field.sensitive ||
    isAllowed?.(field) ||
    (field.id === "customer" && access.canSeeCustomer) ||
    (field.id === "ocr" && access.canSeeDocuments) ||
    (field.id === "images" && access.canSeeDocuments) ||
    (field.id === "biometrics" && access.canSeeBiometrics);
  const sensitive = fieldList.some((field) => field.sensitive && fields.includes(field.id));

  async function submit() {
    const result = await request.run({ scope, count, fields, delivery });
    if (!result.ok) return;
    const item = { ...result.data, requestedBy: DEMO_USER.id, status: sensitive ? "Waiting for approval" : "Ready" };
    addExport(item);
    setDone(item);
  }

  return (
    <Modal
      title={title}
      description={`${formatNumber(count)} ${count === 1 ? "record" : "records"} · ${scope}`}
      size="lg"
      onClose={() => !request.loading && onClose()}
      footer={
        done ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={request.loading}>
              Cancel
            </Button>
            <Button loading={request.loading} disabled={!fields.length || count === 0} onClick={submit}>
              {sensitive ? "Send for approval" : "Export"}
            </Button>
          </>
        )
      }
    >
      {done ? (
        <div className="flex flex-col gap-3">
          <Alert tone={sensitive ? "info" : "success"} title={done.status}>
            {sensitive
              ? "Another Admin must approve this export because it has sensitive data. You'll get a notification when it's ready."
              : delivery === "link"
                ? "A secure download link was sent to your email. It works for 24 hours."
                : "The file is being written to your connected storage."}
          </Alert>
          <p className="text-sm text-muted">
            Export ID <span className="font-mono text-ink-soft">{done.id}</span>. Recorded in the audit log.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {request.error && <Alert tone="danger">The export couldn't be started. Please try again.</Alert>}
          <fieldset>
            <legend className="text-sm font-medium text-ink">What to include</legend>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {fieldList.map((field) => {
                const permitted = allowed(field);
                return (
                  <li key={field.id} className={cn(!permitted && "opacity-60")}>
                    <Checkbox
                      name={`field-${field.id}`}
                      checked={fields.includes(field.id)}
                      disabled={!permitted}
                      onChange={(event) =>
                        setFields((current) =>
                          event.target.checked ? [...current, field.id] : current.filter((id) => id !== field.id),
                        )
                      }
                      label={
                        <>
                          <span className="block font-medium text-ink">
                            {field.label}
                            {field.sensitive && (
                              <span className="ml-1.5 text-xs font-normal text-warning">Sensitive</span>
                            )}
                          </span>
                          <span className="block text-xs text-muted">
                            {permitted ? field.text : "Your role can't export this"}
                          </span>
                        </>
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Delivery"
              name="delivery"
              options={EXPORT_DELIVERY.map((item) => ({
                value: item.value,
                label: item.label,
                description: item.text,
              }))}
              value={delivery}
              onChange={setDelivery}
              hint={EXPORT_DELIVERY.find((item) => item.value === delivery)?.text}
            />
          </div>
          <p className="flex items-start gap-2 text-xs text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Exports follow your storage and privacy settings, include only what your role may see, and are written to
            the audit log.
            {sensitive && " Sensitive data needs approval from another Admin first."}
          </p>
        </div>
      )}
    </Modal>
  );
}

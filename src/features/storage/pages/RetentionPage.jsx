import { useState } from "react";
import { Lock, Scale } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { memberName } from "../../../lib/demoData";
import { formatDate } from "../../../lib/formatters";
import { FixedRules, NumberField, Section } from "../../workflows/components/builder/parts";
import { PendingChanges } from "../components/StorageParts";
import { RETENTION } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";

const years = (months) =>
  months % 12 === 0 ? `${months / 12} ${months === 12 ? "year" : "years"}` : `${months} months`;

/*
  11.6 Retention settings (PR-279, PR-280): how long each kind of data is kept before automatic deletion.
  Legal minimums can't be lowered, and changes need a second approver.
*/
export default function RetentionPage() {
  const { userId, canManage } = useStorageContext();
  const retention = useStorageStore((state) => state.retention);
  const holds = useStorageStore((state) => state.holds);
  const pending = useStorageStore((state) =>
    state.pending.some((item) => item.status === "Waiting" && item.area === "retention"),
  );
  const requestChange = useStorageStore((state) => state.requestChange);
  const [values, setValues] = useState(retention);
  const [confirming, setConfirming] = useState(false);
  const [sent, setSent] = useState(false);
  const errors = Object.fromEntries(
    RETENTION.map((item) => {
      const value = values[item.id];
      return [
        item.id,
        value == null || value < item.min || value > item.max ? `Between ${item.min} and ${item.max} months.` : null,
      ];
    }),
  );
  const changes = RETENTION.filter((item) => values[item.id] !== retention[item.id]);
  const valid = !Object.values(errors).some(Boolean);
  const readOnly = !canManage || pending;

  return (
    <div className="flex flex-col gap-5">
      <PendingChanges area="retention" />
      {sent && (
        <Alert tone="success" title="Sent for approval">
          The current periods stay in place until a second person approves.
        </Alert>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Section
          title="Retention periods"
          description="Data is deleted automatically once its period ends, unless a legal hold or legal rule keeps it."
          action={
            canManage && (
              <div className="flex gap-2">
                {changes.length > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => setValues(retention)}>
                    Undo
                  </Button>
                )}
                <Button size="sm" disabled={readOnly || !changes.length || !valid} onClick={() => setConfirming(true)}>
                  Save and ask for approval
                </Button>
              </div>
            )
          }
        >
          <ul className="-my-2 divide-y divide-line">
            {RETENTION.map((item) => (
              <li key={item.id} className="grid gap-3 py-3.5 sm:grid-cols-[1fr_14rem] sm:items-start">
                <div>
                  <p className="text-sm font-medium text-ink">{item.label}</p>
                  <p className="text-xs text-muted">
                    Now kept {years(retention[item.id])}. Allowed {item.min} to {item.max} months.
                  </p>
                  {item.legal && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-warning">
                      <Lock className="size-3.5" aria-hidden="true" />
                      {item.legal}
                    </p>
                  )}
                </div>
                <NumberField
                  label={`${item.label} retention`}
                  unit="months"
                  min={item.min}
                  max={item.max}
                  value={values[item.id]}
                  error={errors[item.id]}
                  disabled={readOnly}
                  onChange={(next) => {
                    setValues((current) => ({ ...current, [item.id]: next }));
                    setSent(false);
                  }}
                />
              </li>
            ))}
          </ul>
        </Section>

        <div className="flex flex-col gap-5">
          <Section title="Legal holds" description="Data under a hold isn't deleted, whatever its period.">
            {holds.length ? (
              <ul className="flex flex-col gap-2.5">
                {holds.map((hold) => (
                  <li key={hold.id} className="flex items-start gap-2.5 text-sm">
                    <Scale className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                    <span>
                      <span className="font-mono text-[13px] text-ink">{hold.subject}</span>
                      <span className="block text-ink-soft">{hold.reason}</span>
                      <span className="block text-xs text-muted">
                        Since {formatDate(hold.placedAt)} by {memberName(hold.placedBy) ?? "your team"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No legal holds.</p>
            )}
          </Section>
          <FixedRules
            title="How deletion works"
            items={[
              "Runs every day for data past its period",
              "Legal and contractual rules and legal holds come first; legal minimums can't be bypassed",
              "Follows your storage setup: files in your storage are deleted there too",
              "Backups age out on their own schedule and are never restored against a deletion",
            ]}
          />
        </div>
      </div>

      <AnimatePresence>
        {confirming && (
          <Modal
            title="Change retention periods?"
            onClose={() => setConfirming(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    requestChange(
                      {
                        area: "retention",
                        summary: changes
                          .map((item) => `${item.label}: ${retention[item.id]} to ${values[item.id]} months`)
                          .join("; "),
                        patch: { retention: Object.fromEntries(changes.map((item) => [item.id, values[item.id]])) },
                      },
                      userId,
                    );
                    setConfirming(false);
                    setSent(true);
                  }}
                >
                  Ask for approval
                </Button>
              </>
            }
          >
            <ul className="flex flex-col gap-1.5 text-sm text-ink">
              {changes.map((item) => (
                <li key={item.id}>
                  {item.label}: {years(retention[item.id])} → {years(values[item.id])}
                </li>
              ))}
            </ul>
            {changes.some((item) => values[item.id] < retention[item.id]) && (
              <p className="mt-3 text-sm text-warning">
                Shorter periods mean older data is deleted at the next daily run after approval. It can't be brought
                back.
              </p>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

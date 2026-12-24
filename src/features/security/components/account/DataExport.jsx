import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Download, FileArchive } from "lucide-react";
import { Alert } from "../../../../components/ui/Alert";
import { Badge } from "../../../../components/ui/Badge";
import { Button } from "../../../../components/ui/Button";
import { Checkbox } from "../../../../components/ui/Checkbox";
import { Modal } from "../../../../components/ui/Modal";
import { formatBytes, formatDate, formatDateTime } from "../../../../lib/formatters";
import { Section, Segmented } from "../../../workflows/components/builder/parts";
import { useTeamStore } from "../../../team/stores/useTeamStore";
import { EXPORT_FORMATS, EXPORT_PARTS } from "../../data/accountConfig";
import { DOWNLOAD_DAYS } from "../../data/accountTiming";
import { exportState, useAccountStore } from "../../stores/useAccountStore";

const STATE_TONES = { Waiting: "warning", Preparing: "info", Ready: "success", Expired: "neutral", Rejected: "danger" };
const STATE_TEXT = {
  Waiting: "Waiting for a second Admin",
  Preparing: "Preparing the file",
  Ready: "Ready to download",
  Expired: "Link expired",
  Rejected: "Not approved",
};

function useNow(ms = 2000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}

// Full company data export (PR-279 to PR-286, PR-386 to PR-396). Exporting biometrics needs a second Admin.
export function DataExport({ userId, canManage, storageOwn, closed }) {
  const exports = useAccountStore((state) => state.exports);
  const requestExport = useAccountStore((state) => state.requestExport);
  const members = useTeamStore((state) => state.members);
  const [open, setOpen] = useState(false);
  const [parts, setParts] = useState(EXPORT_PARTS.filter((item) => !item.sensitive).map((item) => item.id));
  const [format, setFormat] = useState("json");
  const [notice, setNotice] = useState(null);
  const [download, setDownload] = useState(null);
  const now = useNow();
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Someone";

  function toggle(id, checked) {
    setParts((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  }

  function submit() {
    requestExport({ parts, format }, userId);
    setNotice(
      parts.includes("media")
        ? {
            tone: "info",
            text: "Requested. Another Admin needs to approve it in Team → Approvals before the file is made.",
          }
        : { tone: "success", text: "Requested. The file is being prepared and will be ready in a moment." },
    );
    setOpen(false);
  }

  return (
    <Section
      title="Export company data"
      description="One file with your company's data, to keep or to move to another provider."
      action={
        canManage && (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Download className="size-4" aria-hidden="true" />
            New export
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-4 p-5">
        {closed && (
          <Alert tone="warning">Your account is closed. Exports stay available until the date shown above.</Alert>
        )}
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
        {exports.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No exports yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line rounded-xl border border-line">
            {exports.map((item) => {
              const state = exportState(item, now);
              const names = item.parts.map((id) => EXPORT_PARTS.find((part) => part.id === id)?.label).join(", ");
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <FileArchive className="size-5 shrink-0 text-muted" aria-hidden="true" />
                  <div className="min-w-0 flex-1 basis-60">
                    <p className="truncate text-sm font-medium text-ink" title={names}>
                      {names}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.format.toUpperCase()} · Asked by {who(item.requestedBy)} ·{" "}
                      {formatDateTime(item.requestedAt)}
                      {state === "Ready" &&
                        ` · ${formatBytes(item.size)} · Link works until ${formatDate(item.expiresAt)}`}
                      {item.rejection && ` · Reason: ${item.rejection}`}
                    </p>
                  </div>
                  <Badge tone={STATE_TONES[state]}>{STATE_TEXT[state]}</Badge>
                  {state === "Ready" && canManage && (
                    <Button size="sm" variant="outline" onClick={() => setDownload(item)}>
                      Download
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-muted">
          Download links work for {DOWNLOAD_DAYS} days and every download is recorded in the audit log.
          {storageOwn &&
            " Documents in your own storage are already with you, so the export lists them without copying."}
        </p>
      </div>

      <AnimatePresence>
        {open && (
          <Modal
            title="Export company data"
            description="Choose what goes in the file. Everything is for the current company, across all workspaces."
            size="md"
            onClose={() => setOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button disabled={parts.length === 0} onClick={submit}>
                  {parts.includes("media") ? "Ask for approval" : "Start export"}
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {EXPORT_PARTS.map((item) => (
                  <li key={item.id}>
                    <Checkbox
                      checked={parts.includes(item.id)}
                      onChange={(event) => toggle(item.id, event.target.checked)}
                      label={
                        <span className="flex flex-col">
                          <span className="flex items-center gap-2 font-medium text-ink">
                            {item.label}
                            {item.sensitive && <Badge tone="warning">Sensitive</Badge>}
                          </span>
                          <span className="text-xs text-muted">{item.text}</span>
                        </span>
                      }
                    />
                  </li>
                ))}
              </ul>
              <Segmented
                label="Format"
                group="export-format"
                options={EXPORT_FORMATS}
                value={format}
                onChange={setFormat}
              />
              <p className="text-xs text-muted">
                Passwords, API secrets and webhook signing secrets are never exported.
              </p>
            </div>
          </Modal>
        )}
        {download && (
          <Modal
            title="Download started"
            description="Demo only. In the live portal this downloads the encrypted file."
            size="sm"
            onClose={() => setDownload(null)}
            footer={<Button onClick={() => setDownload(null)}>Done</Button>}
          >
            <p className="text-sm text-ink-soft">
              {`octify-export-${download.id}.${download.format}.zip`} · {formatBytes(download.size)}. This download is
              recorded in the audit log.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </Section>
  );
}

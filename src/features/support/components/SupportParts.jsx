import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatBytes } from "../../../lib/formatters";
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_MAX_FILES, ATTACHMENT_TYPES, TICKET_STATUSES } from "../data/supportConfig";

export function TicketStatus({ status }) {
  return <Badge tone={TICKET_STATUSES[status]}>{status}</Badge>;
}

// Permitted attachments (PR-337): screenshots, PDFs, logs. Only names and sizes are kept in the UI phase.
export function AttachmentPicker({ files, onChange }) {
  const input = useRef(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState([]);

  function pick(event) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    const wrong = chosen.find((file) => !ATTACHMENT_TYPES.includes(file.type));
    const big = chosen.find((file) => file.size > ATTACHMENT_MAX_BYTES);
    if (wrong) return setError(`${wrong.name} can't be attached. Use PNG, JPG, PDF, TXT or JSON.`);
    if (big) return setError(`${big.name} is larger than ${formatBytes(ATTACHMENT_MAX_BYTES)}.`);
    if (files.length + chosen.length > ATTACHMENT_MAX_FILES)
      return setError(`Attach up to ${ATTACHMENT_MAX_FILES} files.`);
    setError("");
    // Demo only: a short wait stands in for the upload and malware check (PR-381).
    setUploading(chosen.map((file) => file.name));
    setTimeout(() => {
      onChange([...files, ...chosen.map((file) => ({ name: file.name, size: file.size }))]);
      setUploading([]);
    }, 800);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" loading={uploading.length > 0} onClick={() => input.current.click()}>
          <Paperclip className="size-4" aria-hidden="true" />
          Attach files
        </Button>
        {uploading.map((name) => (
          <span key={name} role="status" className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs text-muted">
            Uploading {name}…
          </span>
        ))}
        {files.map((file, index) => (
          <span
            key={`${file.name}-${index}`}
            className="flex items-center gap-1 rounded-lg bg-surface-muted py-1 pr-1 pl-2.5 text-xs text-ink-soft"
          >
            {file.name} · {formatBytes(file.size)}
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              onClick={() => onChange(files.filter((_, item) => item !== index))}
              className="rounded p-0.5 hover:bg-line"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
      <input
        ref={input}
        type="file"
        multiple
        accept={ATTACHMENT_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={pick}
      />
      <p className="mt-1.5 text-xs text-muted">
        Screenshots, PDFs or logs, up to {formatBytes(ATTACHMENT_MAX_BYTES)} each. Never attach customer documents,
        selfies or secrets: a session ID is enough.
      </p>
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

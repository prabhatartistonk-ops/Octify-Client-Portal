import { useId, useRef, useState } from "react";
import { FileText, LoaderCircle, Trash2, UploadCloud } from "lucide-react";
import { formatBytes, formatDate } from "../../lib/formatters";
import { cn } from "../../lib/utils";
import { Field } from "./Input";

/*
  Document upload with drag and drop. Keeps a list of uploaded file records ({ id, name, size, type, uploadedAt }).
  upload(file) sends one file and resolves to its record; checks type and size before sending.
*/
export function FileUpload({
  label,
  hint,
  error,
  required,
  name,
  files = [],
  onChange,
  upload,
  multiple = false,
  accept = [],
  acceptLabel,
  maxBytes,
  disabled = false,
}) {
  const id = useId();
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [pending, setPending] = useState([]);
  const [localError, setLocalError] = useState("");
  const shownError = localError || error;
  const rules = [acceptLabel, maxBytes && `up to ${formatBytes(maxBytes)}`].filter(Boolean).join(", ");

  async function addFiles(list) {
    const chosen = Array.from(list).slice(0, multiple ? undefined : 1);
    if (!chosen.length) return;
    const wrongType = chosen.find((file) => accept.length && !accept.includes(file.type));
    const tooBig = chosen.find((file) => maxBytes && file.size > maxBytes);
    if (wrongType) return setLocalError(`${wrongType.name} isn't a supported file. Use ${acceptLabel}.`);
    if (tooBig) return setLocalError(`${tooBig.name} is larger than ${formatBytes(maxBytes)}.`);
    setLocalError("");
    setPending(chosen.map((file) => file.name));
    try {
      const uploaded = await Promise.all(chosen.map((file) => upload(file)));
      onChange(multiple ? [...files, ...uploaded] : uploaded);
    } catch {
      setLocalError("Upload failed. Please try again.");
    } finally {
      setPending([]);
    }
  }

  const busy = pending.length > 0;
  const showDropZone = multiple || (!files.length && !busy);

  return (
    <Field label={label} hint={hint ?? rules} error={shownError} required={required} id={id}>
      <div className="flex flex-col gap-2">
        {files.length > 0 && (
          <ul className="flex flex-col gap-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-fg">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-medium text-ink">{file.name}</span>
                  <span className="block text-xs text-muted">
                    {formatBytes(file.size)} · Uploaded {formatDate(file.uploadedAt)}
                  </span>
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => onChange(files.filter((item) => item.id !== file.id))}
                    aria-label={`Remove ${file.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {busy && (
          <p
            className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm text-muted"
            role="status"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Uploading {pending.join(", ")}…
          </p>
        )}

        {showDropZone && !disabled && (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (!busy) addFiles(event.dataTransfer.files);
            }}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-5 text-center transition-colors",
              dragging ? "border-brand bg-brand-soft/60" : "border-line-strong bg-surface",
              shownError && "border-danger",
            )}
          >
            <UploadCloud className="size-6 text-muted" aria-hidden="true" />
            <p className="text-sm text-ink-soft">
              Drag a file here or{" "}
              <button
                id={id}
                name={name}
                type="button"
                disabled={busy}
                onClick={() => input.current?.click()}
                aria-invalid={Boolean(shownError) || undefined}
                aria-describedby={shownError ? `${id}-error` : `${id}-hint`}
                className="font-semibold text-brand-fg hover:underline"
              >
                {files.length ? "add another" : "choose a file"}
              </button>
            </p>
          </div>
        )}

        {!multiple && files.length > 0 && !disabled && !busy && (
          <button
            name={name}
            type="button"
            onClick={() => input.current?.click()}
            className="w-fit text-xs font-semibold text-brand-fg hover:underline"
          >
            Replace file
          </button>
        )}

        {disabled && !files.length && <p className="text-sm text-muted">No file uploaded.</p>}

        {!disabled && (
          <input
            ref={input}
            type="file"
            accept={accept.join(",")}
            multiple={multiple}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        )}
      </div>
    </Field>
  );
}

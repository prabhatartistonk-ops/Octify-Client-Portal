import { useId, useRef, useState } from "react";
import { ImageUp, LoaderCircle, Lock, Trash2 } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { formatBytes } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { LOGO_MAX_BYTES, LOGO_TYPES, MIN_CONTRAST } from "../data/brandingConfig";
import { contrast, ratioText, textOn } from "../utils/branding";

// Colour picker with its hex code and a readability check (PR-292).
export function ColourField({ label, hint, value, onChange, error, against, disabled }) {
  const id = useId();
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  const ratio = valid ? contrast(value, against ?? textOn(value)) : null;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <p className="text-xs text-muted">{hint}</p>
      <div className="mt-2 flex items-center gap-3">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={valid ? value : "#000000"}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="size-11 shrink-0 cursor-pointer rounded-xl border border-line-strong bg-surface p-1 disabled:cursor-not-allowed"
        />
        <input
          id={id}
          value={value}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={`${id}-check`}
          onChange={(event) =>
            onChange(event.target.value.startsWith("#") ? event.target.value : `#${event.target.value}`)
          }
          className="h-11 w-32 rounded-xl border border-line-strong bg-(--field-bg) px-3 font-mono text-sm text-ink uppercase focus:outline-none focus-visible:outline-2 focus-visible:outline-brand-fg aria-invalid:border-danger"
        />
        {ratio != null && (
          <span
            id={`${id}-check`}
            className={cn("text-xs font-medium", ratio >= MIN_CONTRAST ? "text-success" : "text-danger")}
          >
            {ratio >= MIN_CONTRAST ? "Easy to read" : "Hard to read"} · {ratioText(ratio)}
          </span>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

// Logo upload: PNG, SVG or JPG, read in the browser for the preview.
export function LogoField({ logo, onChange, disabled }) {
  const input = useRef(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState("");

  function pick(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setError("Use a PNG, SVG or JPG file.");
    if (file.size > LOGO_MAX_BYTES) return setError(`Use a file smaller than ${formatBytes(LOGO_MAX_BYTES)}.`);
    setError("");
    setUploading(file.name);
    const reader = new FileReader();
    // Demo only: a short wait stands in for the upload and file check (PR-381).
    reader.onload = () =>
      setTimeout(() => {
        onChange({ name: file.name, dataUrl: reader.result });
        setUploading("");
      }, 700);
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <p className="text-sm font-medium text-ink">Logo</p>
      <p className="text-xs text-muted">
        Shown at the top of every screen. PNG, SVG or JPG up to {formatBytes(LOGO_MAX_BYTES)}, ideally wide and on a
        transparent background.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <div className="grid h-16 w-44 place-items-center rounded-xl border border-line bg-white px-3">
          {uploading ? (
            <span role="status" className="flex items-center gap-2 text-xs text-gray-500">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Uploading…
            </span>
          ) : logo ? (
            <img src={logo.dataUrl} alt="Current logo" className="max-h-10 max-w-full object-contain" />
          ) : (
            <span className="text-xs text-gray-400">No logo</span>
          )}
        </div>
        {!disabled && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={Boolean(uploading)} onClick={() => input.current.click()}>
              <ImageUp className="size-4" aria-hidden="true" />
              {logo ? "Replace" : "Upload"}
            </Button>
            {logo && (
              <Button size="sm" variant="ghost" aria-label="Remove logo" onClick={() => onChange(null)}>
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
        <input
          ref={input}
          type="file"
          accept={LOGO_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={pick}
        />
      </div>
      {logo && <p className="mt-1 text-xs text-muted">{logo.name}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

// Text the platform adds under a custom message, which can't be edited or removed (PR-288).
export function RequiredText({ children }) {
  return (
    <p className="mt-1.5 flex gap-1.5 rounded-lg bg-surface-muted/60 px-3 py-2 text-xs text-muted">
      <Lock className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
      <span>
        Always shown after it: <span className="text-ink-soft">{children}</span>
      </span>
    </p>
  );
}

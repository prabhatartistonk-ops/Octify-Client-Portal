import { useState } from "react";
import { Check, Copy } from "lucide-react";

// IDs, keys and references in mono font with a copy button.
export function IdText({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs">
      {value}
      <button onClick={copy} aria-label={copied ? "Copied" : label} className="rounded p-0.5 text-muted hover:text-ink">
        {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
      </button>
    </span>
  );
}

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../../../components/ui/Button";

// A verification link with a copy button.
export function CopyLink({ url }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-muted/50 p-1.5 pl-3.5">
      <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-soft">{url}</span>
      <Button size="sm" variant="outline" onClick={copy}>
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  );
}

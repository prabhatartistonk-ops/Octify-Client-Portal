import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { cn } from "../../../lib/utils";
import { DELIVERY_STATUSES, KEY_STATUSES } from "../data/devConfig";
import { statusTone } from "../utils/dev";
import { TrendChart } from "../../../components/charts/TrendChart";

export function CopyButton({ value, label = "Copy", className }) {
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
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5 text-success" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      {copied ? "Copied" : label}
    </button>
  );
}

// Code or a command with a copy button. Never holds real secrets.
export function CodeBlock({ code, label }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface-muted/60">
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-1.5">
        <span className="text-xs text-muted">{label}</span>
        <CopyButton value={code} />
      </div>
      <pre className="scrollbar-none overflow-x-auto p-3 font-mono text-[12.5px] leading-5 text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function EnvBadge({ environment }) {
  return environment === "production" ? <Badge tone="brand">Production</Badge> : <Badge tone="warning">Sandbox</Badge>;
}

export function KeyStatusBadge({ status }) {
  return (
    <Badge tone={KEY_STATUSES[status]} dot>
      {status}
    </Badge>
  );
}

export function DeliveryBadge({ status }) {
  return (
    <Badge tone={DELIVERY_STATUSES[status]} dot>
      {status}
    </Badge>
  );
}

export function HttpStatus({ code }) {
  if (code == null) return <span className="text-muted">—</span>;
  const tone = statusTone(code);
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums",
        tone === "success" && "bg-success-soft text-success",
        tone === "warning" && "bg-warning-soft text-warning",
        tone === "danger" && "bg-danger-soft text-danger",
      )}
    >
      {code}
    </span>
  );
}

export function Method({ method }) {
  return (
    <span
      className={cn(
        "inline-block w-12 font-mono text-xs font-semibold",
        method === "GET" ? "text-info" : method === "POST" ? "text-success" : "text-warning",
      )}
    >
      {method}
    </span>
  );
}

// Requests per day as simple bars, with errors on top. Keyboard and screen readers get the numbers as a list.
// API requests per day with errors as the dashed line, drawn with the portal's line chart.
export function UsageBars({ series }) {
  return (
    <TrendChart
      label="API requests per day"
      labels={series.map((day) => new Date(day.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }))}
      current={series.map((day) => day.requests)}
      compare={series.map((day) => day.errors)}
      currentRange="Requests"
      compareRange="Errors"
      compareNoun="errors"
    />
  );
}

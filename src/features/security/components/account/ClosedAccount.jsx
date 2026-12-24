import { useState } from "react";
import { CalendarX2, Download, FileText, Trash2, Wallet } from "lucide-react";
import { formatDate, formatMoney } from "../../../../lib/formatters";
import { useWalletStore } from "../../../billing/stores/useWalletStore";
import { RestrictedNotice } from "../../../onboarding/components/RestrictedNotice";
import { DELETE_AFTER_DAYS, EXPORT_WINDOW_DAYS } from "../../data/accountTiming";

const DAY = 24 * 60 * 60 * 1000;
const after = (iso, days) => new Date(new Date(iso).getTime() + days * DAY).toISOString();

// What a closed account looks like: the key dates, the refund and what still works (PR-028, PR-279 to PR-286).
export function ClosedAccount({ closure }) {
  const available = useWalletStore((state) => state.available);
  const [fallback] = useState(() => new Date().toISOString());
  const closedAt = closure?.closedAt ?? fallback;
  const steps = [
    { icon: CalendarX2, title: "Closed", date: formatDate(closedAt), text: "Sessions, API keys and webhooks stopped." },
    {
      icon: Download,
      title: "Export window ends",
      date: formatDate(after(closedAt, EXPORT_WINDOW_DAYS)),
      text: "Download everything you need before this date.",
    },
    {
      icon: Trash2,
      title: "Data deleted",
      date: formatDate(after(closedAt, DELETE_AFTER_DAYS)),
      text: "Except records the law requires Octify to keep longer.",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <RestrictedNotice status="Closed" reason={closure?.reason} exportLink={false} />
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <step.icon className="size-4" aria-hidden="true" />
              Step {index + 1}
            </div>
            <p className="mt-2 font-semibold text-ink">{step.title}</p>
            <p className="text-lg font-semibold tracking-tight text-ink">{step.date}</p>
            <p className="mt-1 text-sm text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5">
          <Wallet className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-ink">Wallet refund</p>
            <p className="text-muted">
              {available > 0
                ? `${formatMoney(available)} is being refunded to the original payment method. It usually takes 5 to 10 working days.`
                : "There was no balance to refund."}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5">
          <FileText className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-ink">Final statement</p>
            <p className="text-muted">Sent to your billing contact. Past invoices are in the export under Billing.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

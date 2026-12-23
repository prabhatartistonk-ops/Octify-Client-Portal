import { CardHeader, Card } from "../../../../components/ui/Card";
import { formatMoney } from "../../../../lib/formatters";

export function BillingTab({ record, billing }) {
  return (
    <Card>
      <CardHeader title="Billing" description={billing.note} />
      <ul className="divide-y divide-line">
        {billing.items.map((item) => (
          <li key={item.label} className="flex justify-between gap-3 px-6 py-2.5 text-sm">
            <span className="text-ink-soft">{item.label}</span>
            <span className="text-ink tabular-nums">
              {record.environment === "sandbox" ? "Free" : formatMoney(item.amount)}
            </span>
          </li>
        ))}
        <li className="flex justify-between gap-3 px-6 py-3 font-semibold">
          <span>Total charged</span>
          <span className="tabular-nums">{formatMoney(billing.total)}</span>
        </li>
      </ul>
    </Card>
  );
}

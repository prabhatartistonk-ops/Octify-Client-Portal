import { Info, TriangleAlert } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { getCountry } from "../../../../lib/countries";
import { formatDateTime } from "../../../../lib/formatters";
import { areaResults } from "../../utils/kyb";
import { KybCheckBadge } from "../BusinessBadges";

export function SummaryTab({ item, open }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader title="Result by area" description="Each area keeps its own result." />
        <ul className="divide-y divide-line">
          {areaResults(item).map((entry) => (
            <li
              key={`${entry.area}-${entry.detail ?? ""}`}
              className="flex items-center justify-between gap-4 px-6 py-3.5"
            >
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{entry.area}</span>
                {entry.detail && <span className="block text-xs text-muted">{entry.detail}</span>}
              </span>
              <KybCheckBadge result={entry.result} />
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader title="Business" />
          <CardBody>
            <dl className="flex flex-col gap-3">
              {[
                ["Registered name", item.business],
                ["Registration number", item.registrationNumber],
                ["Jurisdiction", getCountry(item.jurisdiction)?.name],
                ["Created", formatDateTime(item.createdAt)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="text-sm break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Open items" description={open.length ? undefined : "Nothing open."} />
          {open.length > 0 && (
            <ul className="flex flex-col gap-2 px-6 pb-5">
              {open.map((entry) => (
                <li key={entry.text} className="flex items-start gap-2 text-sm text-ink">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                  <span>
                    {entry.text}
                    <span className="block text-xs text-muted">{entry.area}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="flex items-start gap-2 text-sm text-muted xl:col-span-3">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        This case decides the business you're onboarding. Your own company's Production approval isn't affected.
      </p>
    </div>
  );
}

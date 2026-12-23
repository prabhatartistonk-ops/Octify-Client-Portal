import { PencilLine, TriangleAlert } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { getCountry } from "../../../../lib/countries";
import { cn } from "../../../../lib/utils";
import { Facts, Locked } from "../../../verifications/components/DetailParts";
import { RiskBadge } from "../../../verifications/components/StatusBadges";

// The right-hand column of the review screen: reasons, customer and OCR data.
export function CaseFactsCards({ record, detail, reasons, inReview, canSeeCustomer, canCorrect, onCorrect }) {
  return (
    <>
      <ReasonsCard detail={detail} reasons={reasons} inReview={inReview} />
      <CustomerCard record={record} customer={detail.customer} canSee={canSeeCustomer} />
      <OcrCard ocr={detail.ocr} canSee={canSeeCustomer} canCorrect={canCorrect} onCorrect={onCorrect} />
    </>
  );
}

// Why the case is in the queue: review reasons, fraud indicators and the rules that applied.
function ReasonsCard({ detail, reasons, inReview }) {
  const suspicious = detail.checks
    .flatMap((check) => check.groups ?? [])
    .filter((group) => group.title === "Possible suspicious activity")
    .flatMap((group) => group.items);
  return (
    <Card>
      <CardHeader
        title={inReview ? "Why this needs review" : "Risk reasons"}
        action={<RiskBadge level={detail.risk.level} />}
      />
      <CardBody className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2.5 text-sm text-ink">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              {reason}
            </li>
          ))}
        </ul>
        <Facts
          columns={1}
          items={[
            ["Fraud indicators", suspicious.length ? suspicious.join(", ") : "None found"],
            ["Rules applied", detail.risk.rules.length ? detail.risk.rules.join(", ") : "None"],
            ["Risk confidence", detail.risk.confidence],
          ]}
        />
      </CardBody>
    </Card>
  );
}

function CustomerCard({ record, customer, canSee }) {
  return (
    <Card>
      <CardHeader title="Customer" />
      <CardBody>
        {canSee ? (
          <Facts
            items={[
              ["Name", customer.name],
              ["Date of birth", customer.dateOfBirth],
              ["Email", customer.email],
              ["Phone", customer.phone],
              ["Country", getCountry(record.country)?.name],
              ["Address", customer.address],
            ]}
          />
        ) : (
          <Locked text="Customer details are hidden for your role." />
        )}
      </CardBody>
    </Card>
  );
}

// What OCR read, with any reviewer correction next to the original value (PR-209).
function OcrCard({ ocr, canSee, canCorrect, onCorrect }) {
  return (
    <Card>
      <CardHeader
        title="Extracted data (OCR)"
        description={ocr ? `Overall confidence ${ocr.overall}` : "No document read yet."}
      />
      {ocr && canSee ? (
        <ul className="divide-y divide-line">
          {ocr.fields.map((field) => (
            <li key={field.label} className="flex items-start gap-3 px-6 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">{field.label}</p>
                <p className="text-sm break-words text-ink">{field.corrected ?? field.value}</p>
                {field.corrected && (
                  <p className="text-xs text-muted">
                    Original: {field.value}
                    {field.correction && ` · corrected by ${field.correction.by}`}
                  </p>
                )}
              </div>
              <span
                className={cn("shrink-0 text-xs tabular-nums", field.confidence < 85 ? "text-warning" : "text-muted")}
              >
                {field.confidence}%
              </span>
              {canCorrect && (
                <button
                  type="button"
                  onClick={() => onCorrect(field)}
                  aria-label={`Correct ${field.label}`}
                  className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
                >
                  <PencilLine className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : ocr ? (
        <CardBody>
          <Locked text="Extracted personal data is hidden for your role." />
        </CardBody>
      ) : null}
    </Card>
  );
}

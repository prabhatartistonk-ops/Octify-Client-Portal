import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { TBody, THead, Table, Td, Th, Tr } from "../../../../components/ui/DataTable";
import { formatDateTime } from "../../../../lib/formatters";
import { cn } from "../../../../lib/utils";
import { CHECK_ERRORS } from "../../data/verificationsConfig";
import { Facts, Locked } from "../DetailParts";
import { CheckStatusBadge } from "../StatusBadges";

export function ChecksTab({ detail, canSeeCustomer }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {detail.checks.map((check) => (
        <CheckCard key={check.key} check={check} />
      ))}
      <Card className="xl:col-span-2">
        <CardHeader
          title="Extracted document data (OCR)"
          description={detail.ocr ? `Overall confidence ${detail.ocr.overall}` : "Appears after the document is read."}
        />
        {detail.ocr ? (
          canSeeCustomer ? (
            <div className="overflow-x-auto">
              <Table className="w-full min-w-[560px] text-left text-sm">
                <THead className="text-xs text-muted">
                  <Tr className="border-b border-line">
                    <Th scope="col" className="px-6 py-2.5 font-medium">
                      Field
                    </Th>
                    <Th scope="col" className="px-3 py-2.5 font-medium">
                      Extracted value
                    </Th>
                    <Th scope="col" className="px-3 py-2.5 font-medium">
                      Reviewer correction
                    </Th>
                    <Th scope="col" className="px-6 py-2.5 text-right font-medium">
                      Confidence
                    </Th>
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {detail.ocr.fields.map((field) => (
                    <Tr key={field.label}>
                      <Td className="px-6 py-2.5 text-muted">{field.label}</Td>
                      <Td className="px-3 py-2.5 text-ink">{field.value}</Td>
                      <Td className="px-3 py-2.5 text-ink">
                        {field.corrected ?? <span className="text-muted">—</span>}
                      </Td>
                      <Td
                        className={cn(
                          "px-6 py-2.5 text-right tabular-nums",
                          field.confidence < 85 ? "text-warning" : "text-ink-soft",
                        )}
                      >
                        {field.confidence}%
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
          ) : (
            <CardBody>
              <Locked text="Extracted personal data is hidden for your role." />
            </CardBody>
          )
        ) : null}
      </Card>
      {detail.government && (
        <Card className="xl:col-span-2">
          <CardHeader
            title="Government database check"
            description="Checked against an official source. Separate from the document image analysis above."
            action={<CheckStatusBadge status={detail.government.status === "Matched" ? "Passed" : "Skipped"} />}
          />
          <CardBody>
            <Facts
              items={[
                ["Status", detail.government.status],
                ["Matched", detail.government.matched.join(", ")],
                ["Not matched", detail.government.mismatched.length ? detail.government.mismatched.join(", ") : "None"],
                ["Provider reference", detail.government.reference],
                ["Method", detail.government.method],
                ["Checked at", formatDateTime(detail.government.at)],
              ]}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function CheckCard({ check }) {
  return (
    <Card>
      <CardHeader title={check.title} description={check.summary} action={<CheckStatusBadge status={check.status} />} />
      <CardBody className="flex flex-col gap-4">
        {check.rows && <Facts items={check.rows} />}
        {check.groups && (
          <div className="grid gap-4 sm:grid-cols-2">
            {check.groups.map((group) => (
              <div key={group.title}>
                <p className="text-xs text-muted">{group.title}</p>
                {group.items.length ? (
                  <ul className="mt-1 flex flex-col gap-0.5 text-sm text-ink">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-muted">None</p>
                )}
              </div>
            ))}
          </div>
        )}
        {check.answers &&
          (check.answers.length ? (
            <dl className="flex flex-col divide-y divide-line">
              {check.answers.map((item) => (
                <div key={item.question} className="grid gap-1 py-2.5 sm:grid-cols-2">
                  <dt className="text-sm text-muted">{item.question}</dt>
                  <dd className="text-sm text-ink">{item.answer}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted">No answers yet.</p>
          ))}
        {check.error && (
          <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            <span className="font-semibold">{CHECK_ERRORS[check.error].label}.</span> {CHECK_ERRORS[check.error].next}
          </p>
        )}
        {check.note && <p className="text-xs text-muted">{check.note}</p>}
      </CardBody>
    </Card>
  );
}

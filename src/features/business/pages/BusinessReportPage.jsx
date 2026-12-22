import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Logo } from "../../../components/ui/Logo";
import { EmptyView } from "../../../components/ui/StatusViews";
import { getCountry } from "../../../lib/countries";
import { DEMO_COMPANY } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { KYB_STATUSES } from "../data/businessConfig";
import { workflowName as kybWorkflowName } from "../../workflows/stores/useWorkflowsStore";
import { useBusinessCases } from "../stores/useBusinessStore";
import { areaResults, openItems } from "../utils/kyb";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const LIMITATIONS = [
  "Results reflect the documents and details the business submitted at the time of verification.",
  "Ownership is traced only through the companies and people submitted for this case.",
  "A representative's identity check doesn't confirm their authority to act for the business.",
  "Approving this business doesn't change your own company's Production approval.",
];

// Business verification report (PR-201, PR-451, PR-452). Printable; "Save as PDF" in the print dialog downloads it.
export default function BusinessReportPage({ basePath = "/verifications/business" }) {
  const { caseId } = useParams();
  const item = useBusinessCases().find((entry) => entry.id === caseId);
  const [generatedAt] = useState(() => new Date().toISOString());

  if (!item) return <EmptyView title="Case not found" text={`No business verification case with ID ${caseId}.`} />;

  const open = openItems(item);
  const rows = [
    ["Case ID", item.id],
    ["Business reference", item.ref ?? "—"],
    ["Registered name", item.business ?? "Not submitted"],
    ["Registration number", item.registrationNumber ?? "—"],
    ["Jurisdiction", getCountry(item.jurisdiction)?.name ?? "—"],
    ["Workflow", `${kybWorkflowName(item.workflow)} · v${item.workflowVersion}`],
    ["Verification date", formatDateTime(item.decision?.at ?? item.createdAt)],
    ["Final decision", KYB_STATUSES[item.status].label],
  ];

  return (
    <div className="print-report mx-auto max-w-4xl">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`${basePath}/${item.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to case
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden="true" />
          Print or save as PDF
        </Button>
      </div>

      <article className="rounded-2xl border border-line bg-surface p-8 text-ink print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <Logo />
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">Business verification report</h1>
            <p className="mt-1 text-sm text-muted">
              {DEMO_COMPANY.legalName} · generated {formatDateTime(generatedAt)}
            </p>
          </div>
          <p className="rounded-lg border border-line px-3 py-1.5 font-mono text-sm">{item.id}</p>
        </header>

        <section className="border-b border-line py-6">
          <h2 className="text-base font-semibold">Summary</h2>
          <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-line/60 pb-2 text-sm sm:block sm:border-0 sm:pb-0"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-b border-line py-6">
          <h2 className="text-base font-semibold">Verification methods and results</h2>
          <Table className="mt-3 w-full text-left text-sm">
            <THead className="text-xs text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="py-2 pr-3 font-medium">
                  Area
                </Th>
                <Th scope="col" className="py-2 pr-3 font-medium">
                  Method
                </Th>
                <Th scope="col" className="py-2 font-medium">
                  Result
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line align-top">
              {areaResults(item).map((entry) => (
                <Tr key={`${entry.area}-${entry.detail ?? ""}`}>
                  <Td className="py-2.5 pr-3 font-medium">
                    {entry.area}
                    {entry.detail && <span className="block text-xs font-normal text-muted">{entry.detail}</span>}
                  </Td>
                  <Td className="py-2.5 pr-3 text-ink-soft">
                    {entry.detail
                      ? "Identity check and authority evidence, checked separately"
                      : "Submitted details compared with supporting evidence"}
                  </Td>
                  <Td className="py-2.5">{entry.result}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </section>

        <section className="border-b border-line py-6">
          <h2 className="text-base font-semibold">Decision</h2>
          {item.decision ? (
            <p className="mt-3 text-sm text-ink-soft">
              {KYB_STATUSES[item.decision.status].label} by {item.decision.by} on {formatDateTime(item.decision.at)}:{" "}
              {item.decision.reason}
              {item.decision.note && `. ${item.decision.note}`}
            </p>
          ) : (
            <div className="mt-3 text-sm text-ink-soft">
              <p>No final decision yet. Current status: {KYB_STATUSES[item.status].label}.</p>
              {open.length > 0 && (
                <ul className="mt-2 list-disc pl-5">
                  {open.map((entry) => (
                    <li key={entry.text}>{entry.text}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <section className="pt-6">
          <h2 className="text-base font-semibold">Limitations</h2>
          <ul className="mt-3 list-disc pl-5 text-sm text-ink-soft">
            {LIMITATIONS.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}

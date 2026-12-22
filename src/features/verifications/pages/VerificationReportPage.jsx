import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Logo } from "../../../components/ui/Logo";
import { EmptyView } from "../../../components/ui/StatusViews";
import { getCountry } from "../../../lib/countries";
import { DEMO_COMPANY } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { RISK_LEVELS, SESSION_STATUSES } from "../data/verificationsConfig";
import { buildDetail } from "../data/verificationsDemo";
import { useRecords } from "../hooks/useRecords";
import { getVerificationAccess } from "../utils/access";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const LIMITATIONS = [
  "Results reflect the documents and captures provided at the time of verification.",
  "Face similarity scores are model comparison results, not guaranteed probabilities.",
  "Email and phone checks confirm control of the address or number, not identity.",
  "Age estimation is an estimate and never replaces the documented date of birth.",
  "Location from device and network data is estimated.",
];

// 5.8 Verification report (PR-201). Printable; "Save as PDF" in the print dialog downloads it.
export default function VerificationReportPage() {
  const { id } = useParams();
  const role = useAuthStore((state) => state.user?.role);
  const access = getVerificationAccess(role);
  const record = useRecords().find((item) => item.id === id);
  const detail = useMemo(() => (record ? buildDetail(record) : null), [record]);
  const [generatedAt] = useState(() => new Date().toISOString());

  if (!record) return <EmptyView title="Session not found" text={`No session with ID ${id}.`} />;

  const rows = [
    ["Session ID", record.id],
    ["Customer reference", record.ref ?? "—"],
    ["Customer", access.canSeeCustomer ? detail.customer.name : "Hidden for your role"],
    ["Country", getCountry(record.country)?.name],
    ["Workflow", `${workflowName(record.workflow)} · v${record.workflowVersion}`],
    ["Verification date", formatDateTime(record.completedAt ?? record.createdAt)],
    ["Final decision", SESSION_STATUSES[record.status].label],
    ["Risk level", RISK_LEVELS[record.risk]?.label],
    ["Environment", record.environment === "sandbox" ? "Sandbox (test data)" : "Production"],
  ];

  return (
    <div className="print-report mx-auto max-w-4xl">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/verifications/users/${record.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to session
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
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">Verification report</h1>
            <p className="mt-1 text-sm text-muted">
              {DEMO_COMPANY.legalName} · generated {formatDateTime(generatedAt)}
            </p>
          </div>
          <p className="rounded-lg border border-line px-3 py-1.5 font-mono text-sm">{record.id}</p>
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
                  Check
                </Th>
                <Th scope="col" className="py-2 pr-3 font-medium">
                  Method
                </Th>
                <Th scope="col" className="py-2 pr-3 font-medium">
                  Result
                </Th>
                <Th scope="col" className="py-2 font-medium">
                  Details
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line align-top">
              {detail.checks.map((check) => (
                <Tr key={check.key}>
                  <Td className="py-2.5 pr-3 font-medium">{check.title}</Td>
                  <Td className="py-2.5 pr-3 text-ink-soft">
                    {check.rows?.find(([label]) => label === "Method")?.[1] ?? "Automated check"}
                  </Td>
                  <Td className="py-2.5 pr-3">{check.status}</Td>
                  <Td className="py-2.5 text-ink-soft">{check.summary}</Td>
                </Tr>
              ))}
              {detail.government && (
                <Tr>
                  <Td className="py-2.5 pr-3 font-medium">Government database</Td>
                  <Td className="py-2.5 pr-3 text-ink-soft">{detail.government.method}</Td>
                  <Td className="py-2.5 pr-3">{detail.government.status}</Td>
                  <Td className="py-2.5 text-ink-soft">Matched: {detail.government.matched.join(", ")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </section>

        <section className="border-b border-line py-6">
          <h2 className="text-base font-semibold">Decision</h2>
          {detail.final ? (
            <ul className="mt-3 list-disc pl-5 text-sm text-ink-soft">
              {detail.final.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
              <li>{detail.final.ruleVersion}</li>
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              No final decision yet. Current status: {SESSION_STATUSES[record.status].label}.
            </p>
          )}
        </section>

        <section className="pt-6">
          <h2 className="text-base font-semibold">Limitations</h2>
          <ul className="mt-3 list-disc pl-5 text-sm text-ink-soft">
            {LIMITATIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}

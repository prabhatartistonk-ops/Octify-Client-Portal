import { getCountry } from "../../../lib/countries";
import { Section } from "../../workflows/components/builder/parts";
import { RankedBars } from "../../../components/charts/RankedBars";
import { Definitions, ExportButton, ReportFilters, ReportLoading } from "../components/ReportShell";
import { useGenerating } from "../hooks/useGenerating";
import { useReportRecords } from "../hooks/useReportRecords";
import { average, count, documentLabel, groupBy, minutes, percent } from "../utils/reportData";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const summarise = (items) => {
  const decided = count(items, (record) => ["approved", "rejected"].includes(record.status));
  const reasons = groupBy(
    items.filter((record) => record.failureReason),
    "failureReason",
  );
  return {
    volume: items.length,
    success: percent(
      count(items, (record) => record.status === "approved"),
      decided,
    ),
    reason: reasons[0] ? `${reasons[0][0]} (${reasons[0][1].length})` : "—",
    time: minutes(average(items.map((record) => record.platformMs))),
  };
};

function SummaryTable({ title, rows, name, canExport, first }) {
  const csv = [
    [first, "Sessions", "Success rate %", "Top failure reason", "Platform processing time"],
    ...rows.map((row) => [row.label, row.volume, row.success, row.reason, row.time]),
  ];
  return (
    <Section title={title} action={<ExportButton canExport={canExport} name={name} rows={csv} />}>
      <div className="-mx-5 -my-4 overflow-x-auto">
        <Table className="w-full min-w-[640px] text-left text-sm">
          <THead className="text-xs text-muted">
            <Tr className="border-b border-line">
              {csv[0].map((head, index) => (
                <Th
                  key={head}
                  scope="col"
                  className={
                    index === 0
                      ? "px-5 py-2.5 font-medium"
                      : index === 3
                        ? "px-3 py-2.5 font-medium"
                        : "px-3 py-2.5 text-right font-medium"
                  }
                >
                  {head}
                </Th>
              ))}
            </Tr>
          </THead>
          <TBody className="divide-y divide-line">
            {rows.map((row) => (
              <Tr key={row.label}>
                <Td className="px-5 py-2.5 text-ink">{row.label}</Td>
                <Td className="px-3 py-2.5 text-right tabular-nums">{row.volume}</Td>
                <Td className="px-3 py-2.5 text-right tabular-nums">{row.success}%</Td>
                <Td className="px-3 py-2.5 text-ink-soft">{row.reason}</Td>
                <Td className="px-5 py-2.5 text-right tabular-nums">{row.time}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
      {!rows.length && <p className="pt-6 text-center text-sm text-muted">No sessions for these filters.</p>}
    </Section>
  );
}

// 12.7 Country and document analytics (PR-325).
export default function CountryReport({ canExport }) {
  const { list } = useReportRecords();
  const loading = useGenerating();
  const countries = groupBy(list, "country").map(([code, items]) => ({
    label: getCountry(code)?.name ?? code,
    ...summarise(items),
  }));
  const documents = groupBy(list, "documentType").map(([id, items]) => ({
    label: documentLabel(id),
    ...summarise(items),
  }));
  const reasons = groupBy(
    list.filter((record) => record.failureReason),
    "failureReason",
  ).map(([label, items]) => ({ label, value: items.length }));

  return (
    <>
      <ReportFilters />
      {loading ? (
        <ReportLoading />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 xl:grid-cols-2">
            <Section title="Sessions per country">
              <RankedBars items={countries.map((item) => ({ label: item.label, value: item.volume }))} />
            </Section>
            <Section title="Failure reasons" description="Rejected sessions only.">
              <RankedBars items={reasons} empty="No rejected sessions for these filters." />
            </Section>
          </div>
          <SummaryTable
            title="By country"
            rows={countries}
            name="octify-country-report.csv"
            canExport={canExport}
            first="Country"
          />
          <SummaryTable
            title="By document"
            rows={documents}
            name="octify-document-report.csv"
            canExport={canExport}
            first="Document"
          />
          <Definitions
            items={[
              ["Success rate", "Approved ÷ (approved + rejected) for that country or document."],
              ["Failure reason", "The main reason recorded on rejected sessions."],
              ["Processing time", "Time Octify spent on checks, without the customer's own time."],
            ]}
          />
        </div>
      )}
    </>
  );
}

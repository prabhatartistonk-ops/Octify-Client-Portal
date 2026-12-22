import { workflowName } from "../../workflows/stores/useWorkflowsStore";
import { Section } from "../../workflows/components/builder/parts";
import { RankedBars } from "../../../components/charts/RankedBars";
import { KpiTile } from "../../../components/charts/KpiTile";
import { TrendChart } from "../../../components/charts/TrendChart";
import { Definitions, ExportButton, ReportFilters, ReportLoading } from "../components/ReportShell";
import { useGenerating } from "../hooks/useGenerating";
import { useReportRecords } from "../hooks/useReportRecords";
import { count, daily, groupBy, percent, statusLabel } from "../utils/reportData";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const FINAL = ["approved", "rejected"];
const DONE = ["approved", "rejected", "review", "resubmission", "processing"];

// 12.7 Verification report (PR-323).
export default function VerificationReport({ canExport }) {
  const { list, filters, now } = useReportRecords();
  const loading = useGenerating();
  const trend = daily(list, Number(filters.range), now);
  const completed = count(list, (record) => DONE.includes(record.status));
  const decided = count(list, (record) => FINAL.includes(record.status));
  const approved = count(list, (record) => record.status === "approved");
  const reviewed = count(list, (record) => record.status === "review" || record.reviewedBy);
  const resubmitted = count(list, (record) => record.status === "resubmission");
  const byWorkflow = groupBy(list, "workflow");
  const rows = [
    [
      "Workflow",
      "Total",
      "Completed",
      "Approved",
      "Rejected",
      "Manual review",
      "Expired",
      "Abandoned",
      "Resubmission rate %",
    ],
    ...byWorkflow.map(([id, items]) => [
      workflowName(id) ?? id,
      items.length,
      count(items, (record) => DONE.includes(record.status)),
      count(items, (record) => record.status === "approved"),
      count(items, (record) => record.status === "rejected"),
      count(items, (record) => record.status === "review"),
      count(items, (record) => record.status === "expired"),
      count(items, (record) => record.status === "abandoned"),
      percent(
        count(items, (record) => record.status === "resubmission"),
        items.length,
      ),
    ]),
  ];

  return (
    <>
      <ReportFilters />
      {loading ? (
        <ReportLoading />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiTile
              label="Sessions"
              value={list.length}
              detail={`${completed} completed (${percent(completed, list.length)}%)`}
            />
            <KpiTile
              label="Approval rate"
              value={`${percent(approved, decided)}%`}
              detail={`${approved} approved of ${decided} decided`}
            />
            <KpiTile
              label="Manual review rate"
              value={`${percent(reviewed, completed)}%`}
              detail={`${reviewed} of ${completed} completed`}
            />
            <KpiTile
              label="Resubmission rate"
              value={`${percent(resubmitted, list.length)}%`}
              detail={`${resubmitted} sessions`}
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <Section title="Sessions per day" description="By the day each session was created.">
              <TrendChart
                label="Sessions per day"
                labels={trend.map((bucket) => bucket.label)}
                current={trend.map((bucket) => bucket.total)}
                compare={trend.map((bucket) => bucket.approved)}
                currentRange="All sessions"
                compareRange="Approved"
                compareNoun="approved"
              />
            </Section>
            <Section title="By status">
              <RankedBars
                items={[
                  "approved",
                  "rejected",
                  "review",
                  "resubmission",
                  "processing",
                  "inProgress",
                  "pending",
                  "expired",
                  "abandoned",
                  "cancelled",
                ]
                  .map((status) => ({
                    label: statusLabel(status),
                    value: count(list, (record) => record.status === status),
                  }))
                  .filter((item) => item.value)}
              />
            </Section>
          </div>
          <Section
            title="By workflow"
            action={<ExportButton canExport={canExport} name="octify-verification-report.csv" rows={rows} />}
          >
            <div className="-mx-5 -my-4 overflow-x-auto">
              <Table className="w-full min-w-[760px] text-left text-sm">
                <THead className="text-xs text-muted">
                  <Tr className="border-b border-line">
                    {rows[0].map((head, index) => (
                      <Th
                        key={head}
                        scope="col"
                        className={index === 0 ? "px-5 py-2.5 font-medium" : "px-3 py-2.5 text-right font-medium"}
                      >
                        {head}
                      </Th>
                    ))}
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {rows.slice(1).map((row) => (
                    <Tr key={row[0]}>
                      {row.map((cell, index) => (
                        <Td
                          key={index}
                          className={
                            index === 0 ? "px-5 py-2.5 text-ink" : "px-3 py-2.5 text-right text-ink-soft tabular-nums"
                          }
                        >
                          {cell}
                        </Td>
                      ))}
                    </Tr>
                  ))}
                  {rows.length > 1 && (
                    <Tr className="font-semibold">
                      <Td className="px-5 py-2.5 text-ink">Total</Td>
                      {rows[0].slice(1, -1).map((_, column) => (
                        <Td key={column} className="px-3 py-2.5 text-right text-ink tabular-nums">
                          {rows.slice(1).reduce((sum, row) => sum + row[column + 1], 0)}
                        </Td>
                      ))}
                      <Td className="px-3 py-2.5 text-right text-ink tabular-nums">
                        {percent(resubmitted, list.length)}
                      </Td>
                    </Tr>
                  )}
                </TBody>
              </Table>
            </div>
            {rows.length === 1 && <p className="pt-6 text-center text-sm text-muted">No sessions for these filters.</p>}
          </Section>
          <Definitions
            items={[
              ["Sessions", "Every session created in the period, whatever its status."],
              [
                "Completed",
                "Sessions the customer finished: processing, manual review, resubmission, approved or rejected.",
              ],
              ["Approval rate", "Approved ÷ (approved + rejected). Sessions still open aren't counted."],
              ["Manual review rate", "Sessions sent to a reviewer ÷ completed sessions, always on that same group."],
              ["Resubmission rate", "Sessions waiting for the customer to send again ÷ all sessions."],
              ["Totals", "Worked out from the same verification records as the Verifications list, so they match."],
            ]}
          />
        </div>
      )}
    </>
  );
}

import { STEP_LIBRARY } from "../../workflows/data/workflowsConfig";
import { Section } from "../../workflows/components/builder/parts";
import { FunnelBars } from "../../../components/charts/FunnelBars";
import { RankedBars } from "../../../components/charts/RankedBars";
import { KpiTile } from "../../../components/charts/KpiTile";
import { Definitions, ExportButton, ReportFilters, ReportLoading } from "../components/ReportShell";
import { useGenerating } from "../hooks/useGenerating";
import { useReportRecords } from "../hooks/useReportRecords";
import { average, count, minutes, percent } from "../utils/reportData";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const DONE = ["approved", "rejected", "review", "resubmission", "processing"];

// 12.7 Customer journey analytics (PR-324).
export default function JourneyReport({ canExport }) {
  const { list, stepsOf } = useReportRecords();
  const loading = useGenerating();
  const started = list.filter((record) => record.status !== "pending");
  const finished = started.filter((record) => DONE.includes(record.status));
  const left = started.filter((record) => ["abandoned", "expired"].includes(record.status));

  // Funnel across the steps of the most used workflow in the filtered set.
  const main = Object.entries(
    started.reduce((map, record) => ({ ...map, [record.workflow]: (map[record.workflow] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1])[0]?.[0];
  const steps = (stepsOf(main) ?? []).filter((key) => key !== "consent" && key !== "ocr");
  const inMain = started.filter((record) => record.workflow === main);
  const funnel = steps.map((key, index) => ({ key, reached: count(inMain, (record) => record.progress.done > index) }));
  const dropOff = steps
    .map((key, index) => ({
      label: STEP_LIBRARY[key]?.label ?? key,
      value: count(left, (record) => record.workflow === main && record.progress.done === index + 1),
    }))
    .filter((item) => item.value);

  const devices = ["Mobile", "Desktop"].map((device) => {
    const group = started.filter((record) => record.device === device);
    const done = group.filter((record) => DONE.includes(record.status));
    return {
      device,
      started: group.length,
      rate: percent(done.length, group.length),
      time: average(done.map((record) => record.customerMs)),
      retries: average(group.map((record) => record.retries)),
    };
  });
  const rows = [
    ["Step", "Reached", "Share of starts %"],
    ...funnel.map((item) => [
      STEP_LIBRARY[item.key]?.label ?? item.key,
      item.reached,
      percent(item.reached, inMain.length),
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
            <KpiTile label="Starts" value={started.length} detail={`${list.length - started.length} not started yet`} />
            <KpiTile
              label="Completion rate"
              value={`${percent(finished.length, started.length)}%`}
              detail={`${finished.length} of ${started.length} starts`}
            />
            <KpiTile
              label="Average time to complete"
              value={minutes(average(finished.map((record) => record.totalMs)))}
              detail={`Customer ${minutes(average(finished.map((record) => record.customerMs)))} · platform ${minutes(average(finished.map((record) => record.platformMs)))}`}
            />
            <KpiTile
              label="Retries per start"
              value={(average(started.map((record) => record.retries)) ?? 0).toFixed(2)}
              detail={`${count(started, (record) => record.retries > 0)} starts needed a retry`}
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Section
              title="Step completion"
              description={main ? `For the most used workflow in this view, ${inMain.length} starts.` : undefined}
              action={<ExportButton canExport={canExport} name="octify-journey-report.csv" rows={rows} />}
            >
              <FunnelBars
                steps={[
                  { key: "start", label: "Started", count: inMain.length },
                  ...funnel.map((item) => ({
                    key: item.key,
                    label: STEP_LIBRARY[item.key]?.label ?? item.key,
                    count: item.reached,
                  })),
                ]}
              />
            </Section>
            <Section title="Where customers leave" description="Last step reached by abandoned and expired sessions.">
              <RankedBars items={dropOff} empty="Nobody left part-way for these filters." />
            </Section>
          </div>
          <Section title="Mobile and desktop">
            <div className="-mx-5 -my-4 overflow-x-auto">
              <Table className="w-full min-w-[520px] text-left text-sm">
                <THead className="text-xs text-muted">
                  <Tr className="border-b border-line">
                    {["Device", "Starts", "Completion rate", "Customer time", "Retries per start"].map(
                      (head, index) => (
                        <Th
                          key={head}
                          scope="col"
                          className={index ? "px-3 py-2.5 text-right font-medium" : "px-5 py-2.5 font-medium"}
                        >
                          {head}
                        </Th>
                      ),
                    )}
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {devices.map((item) => (
                    <Tr key={item.device}>
                      <Td className="px-5 py-2.5 text-ink">{item.device}</Td>
                      <Td className="px-3 py-2.5 text-right tabular-nums">{item.started}</Td>
                      <Td className="px-3 py-2.5 text-right tabular-nums">{item.rate}%</Td>
                      <Td className="px-3 py-2.5 text-right tabular-nums">{minutes(item.time)}</Td>
                      <Td className="px-5 py-2.5 text-right tabular-nums">{(item.retries ?? 0).toFixed(2)}</Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
          </Section>
          <Definitions
            items={[
              ["Starts", "Sessions where the customer opened the flow (every status except Pending)."],
              ["Completion rate", "Starts that reached submission ÷ all starts, on the same group."],
              [
                "Time to complete",
                "From start to submission. Customer time and platform processing time are shown apart.",
              ],
              ["Retries", "Extra capture attempts within a step, per start."],
              ["Where customers leave", "The last step finished by sessions that were abandoned or expired."],
            ]}
          />
        </div>
      )}
    </>
  );
}

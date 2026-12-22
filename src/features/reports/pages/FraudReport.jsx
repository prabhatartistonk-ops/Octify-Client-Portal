import { Section } from "../../workflows/components/builder/parts";
import { RankedBars } from "../../../components/charts/RankedBars";
import { DonutChart } from "../../../components/charts/DonutChart";
import { KpiTile } from "../../../components/charts/KpiTile";
import { Definitions, ExportButton, ReportFilters, ReportLoading } from "../components/ReportShell";
import { useGenerating } from "../hooks/useGenerating";
import { useReportRecords } from "../hooks/useReportRecords";
import { count, groupBy, percent } from "../utils/reportData";

const LEVELS = ["Low", "Medium", "High", "Unknown"];

// 12.7 Fraud and risk analytics (PR-326).
export default function FraudReport({ canExport }) {
  const { list } = useReportRecords();
  const loading = useGenerating();
  const flagged = list.filter((record) => ["Medium", "High"].includes(record.risk) || record.status === "review");
  const indicators = groupBy(
    list.flatMap((record) => record.indicators.map((label) => ({ label }))),
    "label",
  ).map(([label, items]) => ({ label, value: items.length }));
  const duplicates = list.filter((record) => record.duplicate);
  const reviewed = list.filter((record) => record.reviewedBy);
  const outcomes = [
    { label: "Approved after review", value: count(reviewed, (record) => record.status === "approved") },
    { label: "Rejected after review", value: count(reviewed, (record) => record.status === "rejected") },
    { label: "Sent back for resubmission", value: count(reviewed, (record) => record.status === "resubmission") },
    { label: "Still waiting", value: count(list, (record) => record.status === "review") },
  ];
  const rows = [
    ["Risk level", "Sessions", "Share %"],
    ...LEVELS.map((level) => [
      level,
      count(list, (record) => record.risk === level),
      percent(
        count(list, (record) => record.risk === level),
        list.length,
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
              label="Flagged sessions"
              value={flagged.length}
              detail={`${percent(flagged.length, list.length)}% of ${list.length}`}
            />
            <KpiTile
              label="High risk"
              value={count(list, (record) => record.risk === "High")}

              detail="Of all sessions in view"
            />
            <KpiTile
              label="Possible duplicates"
              value={duplicates.length}
              detail={`${count(duplicates, (record) => record.duplicate === "Confirmed by review")} confirmed by review`}
            />
            <KpiTile label="Reviewed" value={reviewed.length} detail={`${outcomes[3].value} still waiting`} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Section
              title="Risk levels"
              action={<ExportButton canExport={canExport} name="octify-risk-report.csv" rows={rows} />}
            >
              <DonutChart
                label="Risk levels"
                centerLabel="sessions"
                parts={LEVELS.map((level) => ({ label: level, value: count(list, (record) => record.risk === level) }))}
              />
            </Section>
            <Section title="Common risk indicators">
              <RankedBars items={indicators} empty="No risk indicators for these filters." />
            </Section>
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Section title="Manual review outcomes">
              <RankedBars items={outcomes} />
            </Section>
            <Section title="Duplicate detection">
              <RankedBars
                items={[
                  { label: "Possible duplicate found", value: duplicates.length },
                  {
                    label: "Confirmed by review",
                    value: count(duplicates, (record) => record.duplicate === "Confirmed by review"),
                  },
                  {
                    label: "Not a duplicate",
                    value: count(duplicates, (record) => record.duplicate === "Not a duplicate"),
                  },
                ]}
              />
              <p className="mt-3 text-xs text-muted">Searched within your company only, as set in Fraud & Risk.</p>
            </Section>
          </div>
          <Definitions
            items={[
              ["Flagged sessions", "Medium or High risk, or sent to manual review."],
              [
                "Risk levels",
                "From the risk levels in force when each session was decided. Unknown means not enough information, never Low.",
              ],
              ["Review outcomes", "Sessions a reviewer decided, by their final status."],
              ["Indicators", "A risk indicator isn't proof of fraud on its own."],
            ]}
          />
        </div>
      )}
    </>
  );
}

import { useMemo, useState } from "react";
import { workspaceName } from "../../../lib/demoData";
import { formatMoney } from "../../../lib/formatters";
import { DEMO_EVENTS, DEMO_INVOICES } from "../../billing/data/billingDemo";
import { useWalletStore } from "../../billing/stores/useWalletStore";
import { SERVICES } from "../../verifications/data/verificationsConfig";
import { Section } from "../../workflows/components/builder/parts";
import { RankedBars } from "../../../components/charts/RankedBars";
import { KpiTile } from "../../../components/charts/KpiTile";
import { TrendChart } from "../../../components/charts/TrendChart";
import { Definitions, ExportButton, ReportFilters, ReportLoading } from "../components/ReportShell";
import { useGenerating } from "../hooks/useGenerating";
import { useReportFilters } from "../stores/useReportFilters";
import { groupBy } from "../utils/reportData";

const DAY = 24 * 60 * 60 * 1000;
const compactMoney = (cents) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(cents / 100);
const serviceLabel = (key) => (key === "review" ? "Manual review" : (SERVICES[key]?.label ?? key));

// 12.7 Financial analytics (PR-327). Built from billing events and wallet transactions.
export default function FinancialReport({ canExport }) {
  const filters = useReportFilters((state) => state.filters);
  const transactions = useWalletStore((state) => state.transactions);
  const loading = useGenerating();
  const [now] = useState(() => Date.now());
  const within = (iso) => now - new Date(iso).getTime() <= Number(filters.range) * DAY;
  const events = useMemo(
    () =>
      DEMO_EVENTS.filter(
        (item) =>
          now - new Date(item.at).getTime() <= Number(filters.range) * DAY &&
          (filters.workspace === "all" || item.workspace === filters.workspace) &&
          (filters.service === "all" || item.service === filters.service),
      ),
    [filters, now],
  );
  const spend = events.reduce((sum, item) => sum + item.amount, 0);
  const byService = groupBy(events, "service")
    .map(([key, items]) => ({ label: serviceLabel(key), value: items.reduce((sum, item) => sum + item.amount, 0) }))
    .sort((a, b) => b.value - a.value);
  const byWorkspace = groupBy(events, "workspace").map(([key, items]) => ({
    label: workspaceName(key),
    value: items.reduce((sum, item) => sum + item.amount, 0),
  }));
  const tx = transactions.filter((item) => within(item.at));
  const topUps = tx.filter((item) => item.type === "topup").reduce((sum, item) => sum + item.amount, 0);
  const plan = tx
    .filter((item) => item.type === "service" && item.ref === "plan_growth")
    .reduce((sum, item) => sum - item.amount, 0);
  // Charges per day, oldest first, for the trend line.
  const days = Array.from({ length: Math.min(30, Number(filters.range)) }, (_, index) => {
    const end = now - index * DAY;
    const amount = events
      .filter((item) => end - new Date(item.at).getTime() >= 0 && end - new Date(item.at).getTime() < DAY)
      .reduce((sum, item) => sum + item.amount, 0);
    return { label: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), value: amount };
  }).reverse();
  const rows = [["Service", "Spend (USD)"], ...byService.map((item) => [item.label, item.value / 100])];

  return (
    <>
      <ReportFilters show={["range", "workspace", "service"]} />
      {loading ? (
        <ReportLoading />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiTile
              label="Spending on checks"
              value={formatMoney(spend)}
              detail={`${events.filter((item) => item.amount).length} charged events`}
            />
            <KpiTile label="Plan fees" value={formatMoney(plan)} detail="Monthly subscription charges" />
            <KpiTile label="Top-ups" value={formatMoney(topUps)} detail="Confirmed payments only" />
            <KpiTile
              label="Invoices"
              value={DEMO_INVOICES.filter((item) => within(item.issuedAt)).length}
              detail="Issued in this period"
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Section
              title="By service"
              action={<ExportButton canExport={canExport} name="octify-spend-by-service.csv" rows={rows} />}
            >
              <RankedBars items={byService} format={formatMoney} />
            </Section>
            <Section title="By workspace">
              <RankedBars items={byWorkspace} format={formatMoney} />
            </Section>
          </div>
          <Section title="Spending trend" description="Charges per day.">
            <TrendChart
              label="Spending per day"
              labels={days.map((day) => day.label)}
              current={days.map((day) => day.value)}
              currentRange="Spending"
              format={formatMoney}
              tickFormat={compactMoney}
            />
          </Section>
          <Definitions
            items={[
              [
                "Spending",
                "Charged billing events in the period, at the price list that applied when each was billed.",
              ],
              ["Top-ups", "Successful, confirmed payments. Pending and failed payments aren't counted."],
              ["Not charged", "Free retries, cancelled sessions and ignored duplicates count as $0."],
              ["Totals", "Match Billing events and Transactions for the same filters."],
            ]}
          />
        </div>
      )}
    </>
  );
}

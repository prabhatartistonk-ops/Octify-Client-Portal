import { DonutChart } from "../../../components/charts/DonutChart";
import { STATUS_SERIES } from "./statusTones";

export function StatusDonut({ totals }) {
  return (
    <DonutChart
      label="Session status"
      centerLabel="sessions"
      className="xl:flex-col"
      parts={STATUS_SERIES.map((item) => ({ ...item, value: totals[item.key] ?? 0 }))}
    />
  );
}

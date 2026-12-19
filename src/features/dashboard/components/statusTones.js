import { STATUS_OPTIONS } from "../data/dashboardDemo";

export const STATUS_TONES = {
  pending: "neutral",
  inProgress: "brand",
  approved: "success",
  review: "warning",
  rejected: "danger",
  abandoned: "neutral",
};

export const STATUS_LABELS = {
  ...Object.fromEntries(STATUS_OPTIONS.map((option) => [option.value, option.label])),
  abandoned: "Abandoned",
};

export const RISK_TONES = { Low: "success", Medium: "warning", High: "danger", Unknown: "neutral" };

export const OUTCOME_SERIES = [
  { key: "approved", label: "Approved", fill: "bg-chart-2", stroke: "stroke-chart-2" },
  { key: "review", label: "Manual review", fill: "bg-chart-3", stroke: "stroke-chart-3" },
  { key: "rejected", label: "Rejected", fill: "bg-chart-4", stroke: "stroke-chart-4" },
];

export const STATUS_SERIES = [
  { key: "approved", label: "Approved", fill: "bg-chart-2", stroke: "stroke-chart-2" },
  { key: "review", label: "Manual review", fill: "bg-chart-3", stroke: "stroke-chart-3" },
  { key: "rejected", label: "Rejected", fill: "bg-chart-4", stroke: "stroke-chart-4" },
  { key: "inProgress", label: "In progress", fill: "bg-chart-1", stroke: "stroke-chart-1" },
  { key: "pending", label: "Pending", fill: "bg-muted", stroke: "stroke-muted" },
  { key: "abandoned", label: "Abandoned", fill: "bg-line-strong", stroke: "stroke-line-strong" },
];

export const RISK_SERIES = [
  { key: "low", label: "Low", fill: "bg-chart-2" },
  { key: "medium", label: "Medium", fill: "bg-chart-3" },
  { key: "high", label: "High", fill: "bg-chart-4" },
  { key: "unknown", label: "Unknown", fill: "bg-line-strong" },
];

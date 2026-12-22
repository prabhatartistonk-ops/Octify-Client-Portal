import { DEMO_VERIFICATIONS, DEMO_WEBHOOK_URL, DEMO_WORKFLOWS, DEMO_WORKSPACES } from "../../../lib/demoData";
import { formatMoney } from "../../../lib/formatters";
import { DEMO_RECORDS } from "../../verifications/data/verificationsDemo";

export const ALL = "all";

export const COMPARE_OPTIONS = [
  { value: "previous", label: "Previous period" },
  { value: "lastYear", label: "Same period last year" },
  { value: "none", label: "No comparison" },
];

const RANGE_DAYS = { today: 1, "7d": 7, "30d": 30, "90d": 91 };

function rangeText(daysBack, length) {
  const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const end = new Date();
  end.setDate(end.getDate() - daysBack);
  const start = new Date(end);
  start.setDate(start.getDate() - (length - 1));
  return length === 1 ? format.format(end) : `${format.format(start)} – ${format.format(end)}`;
}

export const RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

export const WORKFLOW_OPTIONS = [
  { value: ALL, label: "All workflows", triggerLabel: "All" },
  ...DEMO_WORKFLOWS.filter((workflow) => workflow.status === "Published").map((workflow) => ({
    value: workflow.id,
    label: workflow.name,
  })),
];

export const COUNTRY_OPTIONS = [
  { value: ALL, label: "All countries", triggerLabel: "All" },
  { value: "IN", label: "India" },
  { value: "NG", label: "Nigeria" },
  { value: "GH", label: "Ghana" },
  { value: "TZ", label: "Tanzania" },
  { value: "US", label: "United States" },
  { value: "JM", label: "Jamaica" },
];

export const SERVICE_OPTIONS = [
  { value: ALL, label: "All services", triggerLabel: "All" },
  { value: "document", label: "Identity document" },
  { value: "liveness", label: "Liveness" },
  { value: "face", label: "Face matching" },
  { value: "email", label: "Email verification" },
  { value: "phone", label: "Phone verification" },
  { value: "device", label: "Device and IP" },
  { value: "address", label: "Proof of address" },
  { value: "kyb", label: "Business verification (KYB)" },
  { value: "video", label: "Video KYC" },
];

export const STATUS_OPTIONS = [
  { value: ALL, label: "All statuses", triggerLabel: "All" },
  { value: "pending", label: "Pending" },
  { value: "inProgress", label: "In Progress" },
  { value: "approved", label: "Approved" },
  { value: "review", label: "Manual Review Required" },
  { value: "rejected", label: "Rejected" },
];

export function getWorkspaceOptions(canSeeAll) {
  const options = DEMO_WORKSPACES.map((workspace) => ({ value: workspace.id, label: workspace.name }));
  return canSeeAll ? [{ value: ALL, label: "All workspaces", triggerLabel: "All" }, ...options] : options;
}

export const DEFAULT_FILTERS = {
  range: "30d",
  workflow: ALL,
  country: ALL,
  service: ALL,
  status: ALL,
};

const RANGE_SHAPE = {
  today: { count: 12, days: 1 / 12, label: (i) => `${String(i * 2).padStart(2, "0")}:00` },
  "7d": { count: 7, days: 1, label: (i, end) => dayLabel(end, 6 - i) },
  "30d": { count: 30, days: 1, label: (i, end) => dayLabel(end, 29 - i) },
  "90d": { count: 13, days: 7, label: (i, end) => dayLabel(end, (12 - i) * 7) },
};

function dayLabel(end, daysBack) {
  const date = new Date(end);
  date.setDate(date.getDate() - daysBack);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(date);
}

function seeded(seedText) {
  let seed = [...seedText].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const SCALE = {
  [ALL]: 1,
  ws_savings: 0.5,
  ws_loans: 0.3,
  ws_cards: 0.2,
  wf_retail: 0.45,
  wf_loans: 0.27,
  wf_video: 0.1,
  wf_cards: 0.18,
  IN: 0.38,
  NG: 0.24,
  GH: 0.12,
  TZ: 0.1,
  US: 0.09,
  JM: 0.07,
};

const SERVICES = {
  document: { share: 1, price: 45 },
  liveness: { share: 0.92, price: 35 },
  face: { share: 0.9, price: 25 },
  email: { share: 0.7, price: 3 },
  phone: { share: 0.64, price: 6 },
  device: { share: 0.88, price: 2 },
  address: { share: 0.22, price: 30 },
  kyb: { share: 0.05, price: 250 },
  video: { share: 0.03, price: 180 },
};

function filterScale({ workspace, workflow, country, service }) {
  const serviceShare = service === ALL ? 1 : SERVICES[service].share;
  return (SCALE[workspace] ?? 1) * SCALE[workflow] * SCALE[country] * serviceShare;
}

function buildSeries(filters, offset = 0) {
  const shape = RANGE_SHAPE[filters.range];
  const random = seeded(`${JSON.stringify(filters)}|${offset}`);
  const perDay = 118 * filterScale(filters);
  const end = new Date();
  return Array.from({ length: shape.count }, (_, index) => {
    const wave = 0.75 + 0.35 * Math.sin((index / shape.count) * Math.PI * 2 + offset);
    const total = Math.max(0, Math.round(perDay * shape.days * wave * (0.8 + random() * 0.45)));
    const rejected = Math.round(total * (0.08 + random() * 0.05));
    const review = Math.round(total * (0.06 + random() * 0.05));
    return { label: shape.label(index, end), approved: total - rejected - review, review, rejected };
  });
}

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

const STATUS_KEYS = ["pending", "inProgress", "abandoned", "approved", "review", "rejected"];

function applyStatus(counts, status) {
  if (status === ALL) return counts;
  const kept = { ...counts };
  STATUS_KEYS.forEach((key) => {
    if (key in kept && key !== status) kept[key] = 0;
  });
  return kept;
}

function buildTotals(series, filters, offset) {
  const random = seeded(`totals|${JSON.stringify(filters)}|${offset}`);
  const decided = {
    approved: sum(series, "approved"),
    review: sum(series, "review"),
    rejected: sum(series, "rejected"),
  };
  const completed = decided.approved + decided.review + decided.rejected;
  const counts = applyStatus(
    {
      pending: Math.round(completed * (0.05 + random() * 0.03)),
      inProgress: Math.round(completed * (0.04 + random() * 0.03)),
      abandoned: Math.round(completed * (0.07 + random() * 0.04)),
      ...decided,
    },
    filters.status,
  );

  const finished = counts.approved + counts.review + counts.rejected;
  const started = finished + counts.inProgress + counts.abandoned;
  return {
    ...counts,
    total: started + counts.pending,
    started,
    finished,
    successRate: counts.approved + counts.rejected > 0 ? counts.approved / (counts.approved + counts.rejected) : null,
    completionRate: started > 0 ? finished / started : null,
    avgSeconds: finished > 0 ? Math.round(138 + random() * 60) : null,
  };
}

function buildSpending(series, totals, filters) {
  const services = filters.service === ALL ? Object.keys(SERVICES) : [filters.service];
  const perSession = services.reduce((cents, key) => cents + SERVICES[key].price * SERVICES[key].share, 0);
  const sessionsInSeries = series.reduce((count, row) => count + row.approved + row.review + row.rejected, 0) || 1;
  const scale = totals.started / sessionsInSeries;
  const points = series.map((row) => ({
    label: row.label,
    amount: Math.round((row.approved + row.review + row.rejected) * scale * perSession),
  }));
  const total = points.reduce((cents, point) => cents + point.amount, 0);
  return { currency: "USD", total, perSession: totals.started ? Math.round(total / totals.started) : 0, points };
}

function buildRisk(totals, filters) {
  const random = seeded(`risk|${JSON.stringify(filters)}`);
  const base = totals.finished;
  const high = Math.round(base * (0.04 + random() * 0.02));
  const medium = Math.round(base * (0.12 + random() * 0.04));
  const unknown = Math.round(base * 0.03);
  const levels = { low: Math.max(0, base - high - medium - unknown), medium, high, unknown };
  const indicators = [
    { key: "vpn", label: "VPN or proxy detected", count: Math.round(base * 0.05) },
    { key: "mismatch", label: "Name or date of birth mismatch", count: Math.round(base * 0.03) },
    { key: "screen", label: "Document shown on a screen", count: Math.round(base * 0.02) },
    { key: "repeat", label: "Repeated attempts, same device", count: Math.round(base * 0.015) },
    { key: "face", label: "Low face match score", count: Math.round(base * 0.012) },
  ].sort((a, b) => b.count - a.count);
  return { levels, indicators };
}

const DROPOFF_STEPS = [
  { key: "opened", label: "Link opened", weight: 1 },
  { key: "consent", label: "Consent given", weight: 0.75 },
  { key: "document", label: "Document captured", weight: 0.4 },
  { key: "selfie", label: "Selfie and liveness", weight: 0.15 },
  { key: "submitted", label: "Submitted", weight: 0 },
];

function buildDropoff(totals) {
  const lost = totals.started - totals.finished;
  return DROPOFF_STEPS.map((step) => ({
    key: step.key,
    label: step.label,
    count: Math.round(totals.finished + lost * step.weight),
  }));
}

export function buildDashboard(filters) {
  const workspaceHasData = !filters.emptyPreview && (SCALE[filters.workspace] ?? 1) > 0;
  const series = buildSeries(filters).map((row) => applyStatus(row, filters.status));
  const previousSeries = buildSeries(filters, 1.3).map((row) => applyStatus(row, filters.status));

  const current = buildTotals(series, filters, 0);
  const previous = buildTotals(previousSeries, filters, 1);

  const countries = COUNTRY_OPTIONS.filter((option) => option.value !== ALL)
    .filter((option) => filters.country === ALL || option.value === filters.country)
    .map((option) => ({
      key: option.value,
      label: option.label,
      tag: option.value,
      count: Math.round(current.total * (filters.country === ALL ? SCALE[option.value] : 1)),
    }))
    .sort((a, b) => b.count - a.count);

  const services = SERVICE_OPTIONS.filter((option) => option.value !== ALL)
    .filter((option) => filters.service === ALL || option.value === filters.service)
    .map((option) => ({
      key: option.value,
      label: option.label,
      count: Math.round(current.started * (filters.service === ALL ? SERVICES[option.value].share : 1)),
    }))
    .sort((a, b) => b.count - a.count);

  const days = RANGE_DAYS[filters.range];
  const total = (row) => row.approved + row.review + row.rejected;
  const lastYearSeries = buildSeries(filters, 2.4).map((row) => applyStatus(row, filters.status));
  const trend = {
    labels: series.map((row) => row.label),
    current: series.map(total),
    currentRange: rangeText(0, days),
    previous: previousSeries.map(total),
    previousRange: rangeText(days, days),
    lastYear: lastYearSeries.map(total),
    lastYearRange: rangeText(365, days),
  };

  return {
    workspaceHasData,
    series,
    trend,
    current,
    previous,
    countries,
    services,
    dropoff: buildDropoff(current),
    spending: buildSpending(series, current, filters),
    risk: buildRisk(current, filters),
    reviewQueue: { waiting: Math.round(current.review * 0.35), overdue: current.review > 0 ? 4 : 0 },
  };
}

export const DEMO_RECENT_SESSIONS = DEMO_VERIFICATIONS;

export function filterRecentSessions(sessions, filters) {
  return sessions.filter(
    (session) =>
      (filters.workspace === ALL || session.workspace === filters.workspace) &&
      (filters.workflow === ALL || session.workflow === filters.workflow) &&
      (filters.country === ALL || session.country === filters.country) &&
      (filters.status === ALL || session.status === filters.status),
  );
}

// Same records as the Manual Review queue, so both screens show one number.
const REVIEW_WAITING = DEMO_RECORDS.filter((record) => record.status === "review").length;

// The wallet alert follows the live balance, so it matches the top bar and the Wallet page.
export const buildAlerts = (wallet) =>
  [
    wallet.available < wallet.lowBalanceAlert && {
      id: "al_wallet",
      tone: "danger",
      title: "Wallet balance is low",
      text: `${formatMoney(wallet.available)} is below your ${formatMoney(wallet.lowBalanceAlert)} alert level. New sessions stop when the balance can't cover them.`,
      to: "/billing/wallet",
      action: "Top up wallet",
      module: "billing",
    },
    {
      id: "al_review",
      tone: "warning",
      title: `${REVIEW_WAITING} sessions waiting for manual review`,
      text: "Flagged sessions need a reviewer's decision before they're final.",
      to: "/review",
      action: "Open queue",
      module: "review",
    },
    {
      id: "al_webhook",
      tone: "danger",
      title: "Webhook deliveries failing",
      text: `${DEMO_WEBHOOK_URL} returned 500 on the last 3 retries.`,
      to: "/developers/webhooks/deliveries",
      action: "View delivery log",
      module: "developers",
    },
    {
      id: "al_storage",
      tone: "danger",
      title: "Storage connection failed",
      text: "Octify couldn't write to your S3 bucket. Affected sessions are paused until it's fixed.",
      to: "/storage/health",
      action: "Check storage",
      module: "storage",
    },
    {
      id: "al_key",
      tone: "warning",
      title: "Sandbox API key expires in 7 days",
      text: "Create a new key before it expires so test calls keep working.",
      to: "/developers/keys",
      action: "Manage keys",
      module: "developers",
    },
    {
      id: "al_security",
      tone: "warning",
      title: "New sign-in from an unknown device",
      text: "Firefox on Linux, unknown location. If this wasn't you, change your password.",
      to: "/settings/security",
      action: "Review activity",
      module: null,
    },
    {
      id: "al_maintenance",
      tone: "info",
      title: "Scheduled maintenance",
      text: "Sunday 21 Dec, 02:00–03:00 IST. Verification links may be slower during this window.",
      to: "/notifications",
      action: "View details",
      module: null,
    },
  ].filter(Boolean);

export const DEMO_CHECKLIST = [
  {
    id: "email",
    label: "Verify your email and phone",
    text: "Secures your account",
    action: "Open",
    done: true,
    to: "/settings",
  },
  {
    id: "workflow",
    label: "Create your first workflow",
    text: "Pick the checks customers go through",
    action: "Create",
    done: true,
    to: "/workflows",
  },
  {
    id: "test",
    label: "Run a test verification",
    text: "Try your workflow in Sandbox",
    action: "Start",
    done: true,
    to: "/verifications/users",
  },
  {
    id: "webhook",
    label: "Add a webhook endpoint",
    text: "Get results in your own system",
    action: "Add",
    done: false,
    to: "/developers",
  },
  {
    id: "team",
    label: "Invite your team",
    text: "Reviewers, developers and admins",
    action: "Invite",
    done: false,
    to: "/team",
  },
  {
    id: "kyb",
    label: "Apply for Production",
    text: "Business details and documents",
    action: "Apply",
    done: false,
    to: "/onboarding",
  },
];

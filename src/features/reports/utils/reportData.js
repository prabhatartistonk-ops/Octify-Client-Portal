import { DOCUMENT_TYPES, SESSION_STATUSES } from "../../verifications/data/verificationsConfig";
import { ALL } from "../stores/useReportFilters";

/*
  Report figures worked out from the same verification records the rest of the portal shows, so totals match
  (PR-330). Fields the demo records don't carry (device, retries, platform time) are filled in the same way
  every time for a given session.
*/

const HOUR = 60 * 60 * 1000;
export const RANGES = { 1: "Last 24 hours", 7: "Last 7 days", 30: "Last 30 days", 90: "Last 90 days" };

function seeded(seed) {
  let value = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const FAILURE_REASONS = [
  "Face didn't match the document",
  "Document expired",
  "Image unreadable",
  "Liveness check failed",
  "Possible document tampering",
];
const INDICATORS = [
  "VPN or proxy",
  "Document number used before",
  "Name differs between steps",
  "Same device, many sessions",
  "Emulator",
  "Screen or printed copy",
];

export function enrich(record) {
  const random = seeded(record.id);
  const total = record.completedAt ? new Date(record.completedAt) - new Date(record.createdAt) : null;
  const platformShare = 0.08 + random() * 0.1;
  return {
    ...record,
    device: random() < 0.68 ? "Mobile" : "Desktop",
    retries: random() < 0.7 ? 0 : random() < 0.75 ? 1 : 2,
    totalMs: total,
    platformMs: total ? Math.round(total * platformShare) : null,
    customerMs: total ? Math.round(total * (1 - platformShare)) : null,
    failureReason: record.status === "rejected" ? FAILURE_REASONS[Math.floor(random() * FAILURE_REASONS.length)] : null,
    indicators: ["Medium", "High"].includes(record.risk) ? INDICATORS.filter(() => random() < 0.35).slice(0, 2) : [],
    duplicate: random() < 0.06 ? (random() < 0.5 ? "Confirmed by review" : "Not a duplicate") : null,
  };
}

export function applyFilters(records, filters, stepsOf, now) {
  return records.filter(
    (record) =>
      now - new Date(record.createdAt).getTime() <= Number(filters.range) * 24 * HOUR &&
      (filters.workspace === ALL || record.workspace === filters.workspace) &&
      (filters.country === ALL || record.country === filters.country) &&
      (filters.document === ALL || record.documentType === filters.document) &&
      (filters.workflow === ALL || record.workflow === filters.workflow) &&
      (filters.status === ALL || record.status === filters.status) &&
      (filters.risk === ALL || record.risk === filters.risk) &&
      (filters.service === ALL || (stepsOf(record.workflow) ?? []).includes(filters.service)),
  );
}

export const count = (list, test) => list.filter(test).length;
export const percent = (part, whole) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);
export const minutes = (ms) =>
  ms == null ? "—" : ms < 60000 ? `${Math.round(ms / 1000)} s` : `${(ms / 60000).toFixed(1)} min`;
export const average = (values) => {
  const list = values.filter((value) => value != null);
  return list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : null;
};

// Groups by a key and returns [key, records] sorted by size.
export function groupBy(list, key) {
  const groups = {};
  list.forEach((item) => {
    const value = typeof key === "function" ? key(item) : item[key];
    (groups[value] ??= []).push(item);
  });
  return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
}

// Daily counts for the trend chart, oldest first.
export function daily(list, days, now) {
  const buckets = Array.from({ length: Math.min(days, 14) }, (_, index) => {
    const end = now - index * 24 * HOUR;
    return {
      end,
      label: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      total: 0,
      approved: 0,
      rejected: 0,
    };
  }).reverse();
  list.forEach((record) => {
    const age = now - new Date(record.createdAt).getTime();
    const index = buckets.length - 1 - Math.floor(age / (24 * HOUR));
    if (buckets[index]) {
      buckets[index].total += 1;
      if (record.status === "approved") buckets[index].approved += 1;
      if (record.status === "rejected") buckets[index].rejected += 1;
    }
  });
  return buckets;
}

export const statusLabel = (status) => SESSION_STATUSES[status]?.label ?? status;
export const documentLabel = (id) => DOCUMENT_TYPES[id]?.label ?? id;

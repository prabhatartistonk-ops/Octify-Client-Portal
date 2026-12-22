import { DEMO_RECORDS } from "../data/verificationsDemo";

// Demo records plus this browser's changes, newest first.
export function mergeRecords(created, changes) {
  return [...created, ...DEMO_RECORDS].map((record) =>
    changes[record.id] ? { ...record, ...changes[record.id] } : record,
  );
}

const contains = (value, query) =>
  String(value ?? "")
    .toLowerCase()
    .includes(query);

// Search and filters (PR-198). Only fields the role may see are searched.
export function filterRecords(records, filters, { canSeeCustomer }) {
  const query = filters.query.trim().toLowerCase();
  const since = filters.range === "all" ? 0 : Date.now() - Number(filters.range) * 24 * 60 * 60 * 1000;
  return records.filter(
    (record) =>
      (!query ||
        contains(record.id, query) ||
        contains(record.ref, query) ||
        (canSeeCustomer && contains(record.customerName, query))) &&
      (filters.country === "all" || record.country === filters.country) &&
      (filters.documentType === "all" || record.documentType === filters.documentType) &&
      (filters.status === "all" || record.status === filters.status) &&
      (filters.risk === "all" || record.risk === filters.risk) &&
      (filters.workflow === "all" || record.workflow === filters.workflow) &&
      (filters.workspace === "all" || record.workspace === filters.workspace) &&
      (filters.reviewer === "all" ||
        (filters.reviewer === "none"
          ? !record.reviewer && !record.reviewedBy
          : record.reviewer === filters.reviewer || record.reviewedBy === filters.reviewer)) &&
      new Date(record.createdAt).getTime() >= since,
  );
}

// A new portal session (PR-061): everything a session must hold, status Pending.
export function newRecord({
  result,
  workflow,
  workspace,
  ref,
  customerName,
  country,
  documentType,
  hours,
  environment,
  createdBy,
  previousSessionId,
}) {
  const created = new Date(result.createdAt);
  return {
    id: result.id,
    url: result.url,
    ref: ref || null,
    customerName: customerName || "—",
    country: country || "IN",
    documentType: documentType || "passport",
    workspace,
    workflow: workflow.id,
    workflowVersion: workflow.version,
    companyId: "cmp_acme",
    environment,
    status: "pending",
    risk: "Unknown",
    reviewer: null,
    createdAt: result.createdAt,
    expiresAt: new Date(created.getTime() + Number(hours) * 60 * 60 * 1000).toISOString(),
    completedAt: null,
    progress: { done: 0, total: workflow.steps.length },
    createdBy,
    previousSessionId: previousSessionId ?? null,
    minutesAgo: 0,
  };
}

/*
  The customer's link for a session. Uses the company's own verification domain once it's switched on in
  Branding (PR-289).
*/
export function sessionLink(record, domain) {
  const base = record.url ?? `https://verify.octify.example/s/${record.id.replace(/^ses_/, "")}`;
  return domain?.status === "active" ? base.replace("verify.octify.example", domain.host) : base;
}

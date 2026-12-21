import { buildDetail } from "../../verifications/data/verificationsDemo";

// Review status, priority and reason for a flagged record (PR-204). Priority comes from the risk level.
export function reviewInfo(record) {
  const detail = buildDetail(record);
  const reasons = detail.risk.factors.filter((factor) => factor !== "VPN or proxy in use");
  return {
    detail,
    reasons,
    priority: record.risk === "High" ? "High" : record.risk === "Medium" ? "Medium" : "Low",
    status:
      record.status !== "review"
        ? "completed"
        : record.escalation
          ? "escalated"
          : record.reviewer
            ? "assigned"
            : "unassigned",
    submittedAt: detail.timeline.find((event) => event.title === "Submitted")?.at ?? record.createdAt,
  };
}

export function waitingFor(iso) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h ${minutes % 60}m` : `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

import { Navigate } from "react-router-dom";
import { Gauge, Info } from "lucide-react";
import { DEMO_TEAM } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useRecords } from "../../verifications/hooks/useRecords";
import { ReviewNav } from "../components/ReviewNav";
import { getReviewAccess } from "../utils/access";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const REVIEWERS = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
const MINUTE = 60 * 1000;

function minutesTaken(record) {
  const decided = record.decidedAt
    ? new Date(record.decidedAt).getTime()
    : new Date(record.createdAt).getTime() + 40 * MINUTE;
  return Math.max(1, Math.round((decided - new Date(record.createdAt).getTime()) / MINUTE));
}

function stats(records, memberId) {
  const open = records.filter((record) => record.status === "review" && record.reviewer === memberId);
  const completed = records.filter((record) => record.reviewedBy === memberId);
  const assigned = records.filter((record) => record.assignedTo === memberId || record.reviewer === memberId);
  const average = completed.length
    ? Math.round(completed.reduce((sum, record) => sum + minutesTaken(record), 0) / completed.length)
    : null;
  const outcome = (status) => completed.filter((record) => record.status === status).length;
  return {
    assigned: assigned.length,
    completed: completed.length,
    average,
    pending: open.length,
    escalated: records.filter((record) => record.escalation?.by === memberId).length,
    outcomes: { approved: outcome("approved"), rejected: outcome("rejected"), resubmission: outcome("resubmission") },
  };
}

const COLUMNS = ["Assigned", "Completed", "Average review time", "Pending", "Escalated", "Outcomes"];

// 6.6 Reviewer performance (PR-212). Shown to balance work, never as a speed ranking.
export default function PerformancePage() {
  const user = useAuthStore((state) => state.user);
  const access = getReviewAccess(user?.role, user?.id);
  const records = useRecords();
  if (!access.canSeePerformance) return <Navigate to="/review" replace />;

  return (
    <>
      <ReviewNav access={access} />
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <Gauge className="size-5 text-muted" aria-hidden="true" />
            Reviewer performance
          </h1>
          <p className="ml-auto text-sm text-muted">All workspaces · listed by name</p>
        </header>
        <p className="flex items-start gap-2.5 border-b border-line bg-surface-muted/40 px-4 py-3 text-sm text-ink-soft sm:px-5">
          <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          These numbers help balance work across the team. A quick review isn't a better review, so there's no ranking
          or speed target.
        </p>
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[860px] text-left text-sm">
            <THead className="text-xs whitespace-nowrap text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="px-5 py-3 font-medium">
                  Reviewer
                </Th>
                {COLUMNS.map((column) => (
                  <Th key={column} scope="col" className="px-3 py-3 font-medium last:pr-5">
                    {column}
                  </Th>
                ))}
              </Tr>
            </THead>
            <TBody className="divide-y divide-line whitespace-nowrap">
              {REVIEWERS.map((member) => {
                const row = stats(records, member.id);
                return (
                  <Tr key={member.id}>
                    <Td className="px-5 py-3">
                      <span className="block font-medium text-ink">{member.name}</span>
                      <span className="block text-xs text-muted">{member.role}</span>
                    </Td>
                    <Td className="px-3 py-3 tabular-nums">{formatNumber(row.assigned)}</Td>
                    <Td className="px-3 py-3 tabular-nums">{formatNumber(row.completed)}</Td>
                    <Td className="px-3 py-3 text-ink-soft tabular-nums">
                      {row.average == null ? "—" : `${row.average} min`}
                    </Td>
                    <Td className="px-3 py-3 tabular-nums">{formatNumber(row.pending)}</Td>
                    <Td className="px-3 py-3 tabular-nums">{formatNumber(row.escalated)}</Td>
                    <Td className="px-3 py-3 pr-5 text-ink-soft">
                      {row.completed
                        ? `${row.outcomes.approved} approved · ${row.outcomes.rejected} rejected · ${row.outcomes.resubmission} resubmission`
                        : "—"}
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </div>
      </section>
    </>
  );
}

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { CardHeader } from "../../../components/ui/Card";
import { COUNTRY_OPTIONS, WORKFLOW_OPTIONS } from "../data/dashboardDemo";
import { RISK_TONES, STATUS_LABELS, STATUS_TONES } from "./statusTones";
import { timeAgo } from "./timeAgo";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const labelOf = (options, value) => options.find((option) => option.value === value)?.label ?? value;

export function RecentSessions({ sessions }) {
  return (
    <section aria-labelledby="recent-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="recent-title">Recent verifications</span>}
        description="Latest sessions that match your filters."
        action={
          <Link
            to="/verifications/users"
            className="inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-brand-fg hover:underline"
          >
            View all
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
      {sessions.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-muted">No recent sessions match these filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[720px] text-left text-sm">
            <THead className="bg-surface-muted/60 text-xs text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="px-6 py-2.5 font-medium">
                  Session
                </Th>
                <Th scope="col" className="px-4 py-2.5 font-medium">
                  Customer ref
                </Th>
                <Th scope="col" className="px-4 py-2.5 font-medium">
                  Workflow
                </Th>
                <Th scope="col" className="px-4 py-2.5 font-medium">
                  Country
                </Th>
                <Th scope="col" className="px-4 py-2.5 font-medium">
                  Status
                </Th>
                <Th scope="col" className="px-4 py-2.5 font-medium">
                  Risk
                </Th>
                <Th scope="col" className="px-6 py-2.5 text-right font-medium">
                  Updated
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line whitespace-nowrap">
              {sessions.map((session) => (
                <Tr
                  key={session.id}
                  cardHref={`/verifications/users/${session.id}`}
                  className="transition-colors hover:bg-surface-muted/50"
                >
                  <Td className="px-6 py-3">
                    <Link
                      to={`/verifications/users/${session.id}`}
                      className="font-mono text-xs font-medium text-brand-fg hover:underline"
                    >
                      {session.id}
                    </Link>
                  </Td>
                  <Td className="px-4 py-3 font-mono text-xs text-ink-soft">{session.ref}</Td>
                  <Td className="px-4 py-3 text-ink-soft">{labelOf(WORKFLOW_OPTIONS, session.workflow)}</Td>
                  <Td className="px-4 py-3 text-ink-soft">{labelOf(COUNTRY_OPTIONS, session.country)}</Td>
                  <Td className="px-4 py-3">
                    <Badge tone={STATUS_TONES[session.status] ?? "neutral"} dot>
                      {STATUS_LABELS[session.status]}
                    </Badge>
                  </Td>
                  <Td className="px-4 py-3">
                    <Badge tone={RISK_TONES[session.risk] ?? "neutral"}>{session.risk}</Badge>
                  </Td>
                  <Td className="px-6 py-3 text-right whitespace-nowrap text-muted">{timeAgo(session.minutesAgo)}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      )}
    </section>
  );
}

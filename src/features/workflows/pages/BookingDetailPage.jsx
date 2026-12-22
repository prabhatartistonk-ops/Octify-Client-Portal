import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, CircleCheck, CircleDashed, CircleX, Info, Video } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { EmptyView } from "../../../components/ui/StatusViews";
import { workspaceName } from "../../../lib/demoData";
import { SessionStatusBadge } from "../../verifications/components/StatusBadges";
import { Section } from "../components/builder/parts";
import { DEMO_AGENTS, DEMO_BOOKINGS } from "../data/videoDemo";
import { AGENT_TYPES, BOOKING_STATUSES } from "../data/workflowsConfig";
import { slotTime } from "../utils/time";

const STEP_ICON = {
  Passed: <CircleCheck className="size-4 text-success" aria-hidden="true" />,
  Failed: <CircleX className="size-4 text-danger" aria-hidden="true" />,
  Incomplete: <CircleDashed className="size-4 text-warning" aria-hidden="true" />,
};

const NO_RESULT = {
  booked: "Results appear here after the call.",
  inProgress: "The call is happening now. Results appear here when it ends.",
  missed: "The customer didn't join, so there's no result. The session keeps its earlier outcome.",
  cancelled: "The booking was cancelled before the call.",
  completed: "No result was recorded.",
};

/*
  7.17 Booking detail (PR-454 to PR-456): when and how the call happens, what happened during it, the AI
  agent's step results or your agent's findings, and the decision. A booking made after an automated
  rejection links back to it; that first rejection is never overwritten.
*/
export default function BookingDetailPage() {
  const { bookingId } = useParams();
  const booking = DEMO_BOOKINGS.find((item) => item.id === bookingId);

  if (!booking)
    return (
      <EmptyView
        icon={Video}
        title="Booking not found"
        text="Check the booking ID, or go back to the list."
        action={
          <Link to="/workflows/video-kyc" className="text-sm font-semibold text-brand-fg hover:underline">
            Back to Video KYC
          </Link>
        }
      />
    );

  const status = BOOKING_STATUSES[booking.status];
  const agent = DEMO_AGENTS.find((item) => item.id === booking.agent);
  const facts = [
    ["Call time (your time)", slotTime(booking.slot)],
    ["Customer's time", `${slotTime(booking.slot, booking.customerZone)} · ${booking.customerZone.replace("_", " ")}`],
    ["Run by", agent ? `${AGENT_TYPES[booking.agentType]} · ${agent.name}` : AGENT_TYPES[booking.agentType]],
    ["Customer reference", booking.ref],
    ["Workspace", workspaceName(booking.workspace)],
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link to="/workflows/video-kyc" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Video KYC
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <h1 className="font-mono text-xl font-semibold text-ink">{booking.id}</h1>
          <Badge tone={status.tone} dot>
            {status.label}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted">
          Session{" "}
          <Link to={`/verifications/users/${booking.session}`} className="font-mono text-brand-fg hover:underline">
            {booking.session}
          </Link>
        </p>
      </div>

      {booking.fallbackFrom && (
        <Alert tone="info" title="Booked after an automated rejection">
          The first check{" "}
          <Link
            to={`/verifications/users/${booking.fallbackFrom.session}`}
            className="font-mono font-semibold text-brand-fg hover:underline"
          >
            {booking.fallbackFrom.session}
          </Link>{" "}
          was rejected: {booking.fallbackFrom.reason}. That result and its reason stay on record.
        </Alert>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-5">
          <Section title="Booking">
            <dl className="-my-2 divide-y divide-line">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr]">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {booking.joining && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface-muted/60 p-3 text-sm text-ink-soft">
                <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                {booking.joining}
              </p>
            )}
          </Section>

          {booking.result?.kind === "ai" && (
            <Section
              title="AI agent results"
              description="Live document snapshots, selfie and dynamic liveness in one call, using the document's capture rules."
            >
              <ul className="flex flex-col gap-2.5">
                {booking.result.steps.map((step) => (
                  <li key={step.label} className="flex items-center gap-3 text-sm">
                    {STEP_ICON[step.status]}
                    <span className="flex-1 text-ink">{step.label}</span>
                    <span className={step.status === "Incomplete" ? "font-medium text-warning" : "text-ink-soft"}>
                      {step.status}
                    </span>
                  </li>
                ))}
              </ul>
              {booking.result.steps.some((step) => step.status === "Incomplete") && (
                <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
                  The call didn't finish, so it can't be approved automatically.
                </p>
              )}
            </Section>
          )}

          {booking.result?.kind === "human" && (
            <Section title="Agent findings" description={agent ? `Recorded by ${agent.name}` : undefined}>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink">
                {booking.result.findings.map((finding) => (
                  <li key={finding}>{finding}</li>
                ))}
              </ul>
            </Section>
          )}

          {booking.result && (
            <Section title="Decision" action={<SessionStatusBadge status={booking.result.decision} />}>
              <p className="text-sm text-ink-soft">{booking.result.decisionNote}</p>
              {booking.result.decision === "review" && (
                <Link
                  to={`/verifications/users/${booking.session}`}
                  className="mt-3 inline-block text-sm font-semibold text-brand-fg hover:underline"
                >
                  Open the session to review
                </Link>
              )}
            </Section>
          )}

          {!booking.result && (
            <Section title="Result">
              <p className="text-sm text-muted">{NO_RESULT[booking.status]}</p>
            </Section>
          )}
        </div>

        <Section title="What happened">
          <ol className="relative flex flex-col gap-4 border-l border-line pl-5">
            {booking.events.map((event) => (
              <li key={`${event.at}-${event.text}`} className="relative">
                <span
                  className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-surface bg-line-strong"
                  aria-hidden="true"
                />
                <p className="text-sm text-ink">{event.text}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                  <CalendarClock className="size-3" aria-hidden="true" />
                  {slotTime(event.at)}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </div>
  );
}

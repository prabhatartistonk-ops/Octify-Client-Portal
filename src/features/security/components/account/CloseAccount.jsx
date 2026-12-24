import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { CalendarClock, Check, CircleAlert, Clock, X } from "lucide-react";
import { Alert } from "../../../../components/ui/Alert";
import { Badge } from "../../../../components/ui/Badge";
import { Button } from "../../../../components/ui/Button";
import { DEMO_COMPANY } from "../../../../lib/demoData";
import { formatDate, formatDateTime, formatMoney } from "../../../../lib/formatters";
import { cn } from "../../../../lib/utils";
import { useWalletStore } from "../../../billing/stores/useWalletStore";
import { useStorageStore } from "../../../storage/stores/useStorageStore";
import { useTeamStore } from "../../../team/stores/useTeamStore";
import { FixedRules, Section } from "../../../workflows/components/builder/parts";
import { DELETE_AFTER_DAYS, EXPORT_WINDOW_DAYS, NOTICE_DAYS } from "../../data/accountTiming";
import { useAccountStore } from "../../stores/useAccountStore";
import { CloseAccountDialog } from "./CloseAccountDialog";

const WHAT_HAPPENS = [
  `A second Admin approves the request. The account closes ${NOTICE_DAYS} days later, and you can cancel until then.`,
  "On the closing date, new sessions stop, sessions in progress are cancelled, API keys are revoked and webhooks stop.",
  "Team members can still sign in, but only to export data and contact support.",
  `Data export stays open for ${EXPORT_WINDOW_DAYS} days after closing.`,
  `Data is deleted ${DELETE_AFTER_DAYS} days after closing, except records the law requires Octify to keep longer.`,
  "Any wallet balance left is refunded to the original payment method with a final statement.",
];

function CheckRow({ ok, warn, title, text, link }) {
  const Icon = ok ? Check : warn ? CircleAlert : X;
  return (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
          ok ? "bg-success-soft text-success" : warn ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger",
        )}
      >
        <Icon className="size-3" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium text-ink">{title}</p>
        <p className="text-muted">
          {text}
          {link && (
            <>
              {" "}
              <Link to={link.to} className="font-medium text-brand-fg hover:underline">
                {link.label}
              </Link>
            </>
          )}
        </p>
      </div>
    </li>
  );
}

// Asking to close the company account (PR-028, PR-040). PROPOSAL: notice period, checks and timings.
export function CloseAccount({ userId, canManage, hasExport, onDemoClose }) {
  const closure = useAccountStore((state) => state.closure);
  const requestClosure = useAccountStore((state) => state.requestClosure);
  const cancelClosure = useAccountStore((state) => state.cancelClosure);
  const waitingTeam = useTeamStore((state) => state.approvals.filter((item) => item.status === "Waiting").length);
  const waitingStorage = useStorageStore((state) => state.pending.filter((item) => item.status === "Waiting").length);
  const waitingExports = useAccountStore((state) => state.exports.filter((item) => item.status === "Waiting").length);
  const waitingApprovals = waitingTeam + waitingStorage + waitingExports;
  const members = useTeamStore((state) => state.members);
  const available = useWalletStore((state) => state.available);
  const [open, setOpen] = useState(false);
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Someone";
  const active = closure && ["Waiting", "Scheduled"].includes(closure.status);

  return (
    <Section title="Close the company account" description="Ends Octify for the whole company, across every workspace.">
      <div className="flex flex-col gap-5 p-5">
        {closure?.status === "Waiting" && (
          <Alert
            tone="warning"
            title="Waiting for a second Admin"
            action={
              canManage && (
                <Button size="sm" variant="outline" onClick={() => cancelClosure(userId)}>
                  Cancel request
                </Button>
              )
            }
          >
            {who(closure.requestedBy)} asked on {formatDateTime(closure.requestedAt)}. Nothing changes until another
            Admin approves it in{" "}
            <Link to="/team/approvals" className="font-medium underline">
              Team → Approvals
            </Link>
            .
          </Alert>
        )}
        {closure?.status === "Scheduled" && (
          <div className="flex flex-wrap items-start gap-4 rounded-xl border border-danger/40 bg-danger-soft/40 p-4">
            <CalendarClock className="size-6 shrink-0 text-danger" aria-hidden="true" />
            <div className="min-w-0 flex-1 basis-60">
              <p className="font-semibold text-ink">Account closes on {formatDate(closure.effectiveAt)}</p>
              <p className="mt-0.5 text-sm text-ink-soft">
                Approved by {who(closure.decidedBy)}. Everything works as normal until then. Export your data before the
                closing date.
              </p>
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => cancelClosure(userId)}>
                  Keep the account
                </Button>
                {import.meta.env.DEV && (
                  <Button size="sm" variant="ghost" onClick={onDemoClose}>
                    <Clock className="size-4" aria-hidden="true" />
                    Demo: close now
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
        {closure?.status === "Rejected" && (
          <Alert tone="danger" title="The closure request wasn't approved">
            {who(closure.decidedBy)}: {closure.rejection}
          </Alert>
        )}
        {closure?.status === "Cancelled" && (
          <Alert tone="info">
            The closure was cancelled by {who(closure.cancelledBy)} on {formatDateTime(closure.cancelledAt)}.
          </Alert>
        )}

        <FixedRules title="What happens when you close" items={WHAT_HAPPENS} />

        {!active && (
          <div>
            <h3 className="text-sm font-semibold">Before you ask</h3>
            <ul className="mt-3 flex flex-col gap-3">
              <CheckRow
                ok={hasExport}
                warn={!hasExport}
                title="Export your data"
                text={hasExport ? "You have a recent export." : "Recommended. You can still export after closing."}
              />
              <CheckRow
                ok={waitingApprovals === 0}
                warn={waitingApprovals > 0}
                title="Approvals waiting"
                text={
                  waitingApprovals > 0
                    ? `${waitingApprovals} waiting. Decide them before the closing date, or they're cancelled.`
                    : "Nothing is waiting."
                }
                link={waitingApprovals > 0 ? { to: "/team/approvals", label: "Open approvals" } : null}
              />
              <CheckRow
                ok={available <= 0}
                warn={available > 0}
                title="Wallet balance"
                text={
                  available > 0
                    ? `${formatMoney(available)} will be refunded after the account closes.`
                    : "Nothing to refund."
                }
              />
            </ul>
          </div>
        )}

        {!active && canManage && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-sm text-muted">You can cancel any time before the closing date.</p>
            <Button variant="danger" onClick={() => setOpen(true)}>
              Ask to close the account
            </Button>
          </div>
        )}
        {!canManage && <Badge>Only Admins can ask to close the account.</Badge>}
      </div>

      <AnimatePresence>
        {open && (
          <CloseAccountDialog
            companyName={DEMO_COMPANY.name}
            onClose={() => setOpen(false)}
            onSubmit={(values) => {
              requestClosure(values, userId);
              useTeamStore.getState().log("approvals", userId, "Asked for approval: Close the company account");
              setOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </Section>
  );
}

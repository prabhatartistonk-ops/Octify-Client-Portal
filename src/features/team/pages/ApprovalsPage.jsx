import { useMemo, useState } from "react";
import { ExternalLink, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/Textarea";
import { formatDateTime } from "../../../lib/formatters";
import { useAccountStore } from "../../security/stores/useAccountStore";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { FixedRules, Segmented } from "../../workflows/components/builder/parts";
import { Avatar } from "../components/TeamParts";
import { APPROVAL_STATUSES, APPROVAL_TYPES, ENTERPRISE_FEATURES } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { permissionLabel, timeAgo } from "../utils/team";

// What happens straight after approval, shown in the confirmation.
const RESULT = {
  permission: "The new role applies straight away.",
  workflow: "The new version goes live for new sessions straight away.",
  storage: "The storage change applies straight away.",
  financial: "The new limit applies straight away.",
  export: "The requester can download the file for 24 hours.",
  companyExport: "The file is prepared and can be downloaded for 7 days.",
  closure: "The account closes at the end of the notice period. It can still be cancelled until then.",
};
const LINKS = {
  storage: "/storage/overview",
  workflow: "/workflows",
  financial: "/billing/wallet",
  permission: "/team/members",
  companyExport: "/security/account",
  closure: "/security/account",
};

/*
  13.6 Maker-checker approvals (PR-040). One queue for every sensitive action, including storage changes,
  which come from the Storage module's own queue. Nobody approves their own request.
*/
export default function ApprovalsPage() {
  const { userId, role, can } = useTeamContext();
  const approvals = useTeamStore((state) => state.approvals);
  const members = useTeamStore((state) => state.members);
  const decide = useTeamStore((state) => state.decide);
  const storagePending = useStorageStore((state) => state.pending);
  const approveStorage = useStorageStore((state) => state.approveChange);
  const rejectStorage = useStorageStore((state) => state.rejectChange);
  const companyExports = useAccountStore((state) => state.exports);
  const closure = useAccountStore((state) => state.closure);
  const decideAccount = useAccountStore((state) => state.decide);
  const [view, setView] = useState("Waiting");
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState("");
  const [now] = useState(() => Date.now());

  const all = useMemo(
    () =>
      [
        ...approvals,
        ...storagePending.map((item) => ({
          ...item,
          type: "storage",
          detail: "",
          source: "storage",
          reason: item.reason,
        })),
        ...companyExports
          .filter((item) => item.parts.includes("media"))
          .map((item) => ({
            ...item,
            type: "companyExport",
            source: "account",
            summary: `Export company data with documents and biometrics (${item.format.toUpperCase()})`,
            status: item.status === "Ready" ? "Approved" : item.status,
            reason: item.rejection,
          })),
        ...(closure && closure.status !== "Cancelled"
          ? [
              {
                ...closure,
                type: "closure",
                source: "account",
                summary: "Close the company account",
                detail: `Reason: ${closure.reason}${closure.note ? `. ${closure.note}` : ""}`,
                status:
                  closure.status === "Waiting" ? "Waiting" : closure.status === "Rejected" ? "Rejected" : "Approved",
                reason: closure.rejection,
              },
            ]
          : []),
      ].sort((a, b) => new Date(b.decidedAt ?? b.requestedAt) - new Date(a.decidedAt ?? a.requestedAt)),
    [approvals, storagePending, companyExports, closure],
  );
  const waiting = all.filter((item) => item.status === "Waiting");
  const rows = view === "Waiting" ? waiting : all.filter((item) => item.status !== "Waiting");
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Someone";

  function blockReason(item) {
    if (item.requestedBy === userId) return "You asked for this. Another person must approve it.";
    if (APPROVAL_TYPES[item.type].adminOnly && role !== "Admin") return "Needs another Admin.";
    const needs = APPROVAL_TYPES[item.type].needs;
    if (!can(needs)) return `Needs someone who can ${permissionLabel(needs).toLowerCase()}.`;
    return "";
  }

  function finish(approved) {
    const item = dialog.item;
    if (item.source === "account") {
      decideAccount(item.type === "closure" ? "closure" : "export", item.id, approved, userId, reason.trim());
      useTeamStore.getState().log("approvals", userId, `${approved ? "Approved" : "Rejected"}: ${item.summary}`);
    } else if (item.source === "storage") {
      if (approved) approveStorage(item.id, userId);
      else rejectStorage(item.id, userId, reason.trim());
      useTeamStore.getState().log("approvals", userId, `${approved ? "Approved" : "Rejected"}: ${item.summary}`);
    } else decide(item.id, approved, userId, reason.trim());
    setNotice(approved ? `Approved. ${RESULT[item.type]}` : `Rejected. ${who(item.requestedBy)} can see your reason.`);
    setDialog(null);
    setReason("");
  }

  return (
    <div className="flex flex-col gap-5">
      {!ENTERPRISE_FEATURES && <Alert tone="info">Approvals by a second person are part of the Enterprise plan.</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <UserCheck className="size-5 text-muted" aria-hidden="true" />
            Approvals
            <Badge tone="brand">Enterprise</Badge>
          </h2>
          <Segmented
            label="Show"
            group="approval-view"
            options={[
              { value: "Waiting", label: `Waiting ${waiting.length}` },
              { value: "Decided", label: "Decided" },
            ]}
            value={view}
            onChange={setView}
          />
        </header>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <UserCheck className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{view === "Waiting" ? "Nothing waiting for approval" : "No decisions yet"}</p>
            <p className="max-w-sm text-sm text-muted">
              Sensitive changes your team asks for show up here for a second person to check.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((item) => {
              const blocked = item.status === "Waiting" ? blockReason(item) : "";
              return (
                <li key={item.id} className="flex flex-wrap items-start gap-4 px-5 py-4">
                  <Avatar name={who(item.requestedBy)} />
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{APPROVAL_TYPES[item.type].label}</Badge>
                      {item.status !== "Waiting" && <Badge tone={APPROVAL_STATUSES[item.status]}>{item.status}</Badge>}
                    </div>
                    <p className="mt-1.5 font-medium text-ink">{item.summary}</p>
                    {item.detail && <p className="text-sm text-ink-soft">{item.detail}</p>}
                    <p className="mt-1 text-xs text-muted">
                      Asked by {who(item.requestedBy)} · {timeAgo(item.requestedAt, now)}
                      {item.decidedBy &&
                        ` · ${item.status} by ${who(item.decidedBy)}, ${formatDateTime(item.decidedAt)}`}
                    </p>
                    {item.reason && (
                      <p className="mt-1.5 rounded-lg bg-surface-muted/60 px-3 py-2 text-xs text-ink-soft">
                        Reason: {item.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {item.status === "Waiting" &&
                      (blocked ? (
                        <p className="max-w-52 text-right text-xs text-muted">{blocked}</p>
                      ) : (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setDialog({ approve: false, item })}>
                            Reject
                          </Button>
                          <Button size="sm" onClick={() => setDialog({ approve: true, item })}>
                            Approve
                          </Button>
                        </div>
                      ))}
                    {LINKS[item.type] && (
                      <Link
                        to={LINKS[item.type]}
                        className="flex items-center gap-1 text-xs font-medium text-brand-fg hover:underline"
                      >
                        Open where it applies
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <FixedRules
        title="How approvals work"
        items={[
          "One person asks (the maker) and a different person decides (the checker).",
          "The checker needs the same permission the change needs, for example Manage storage for storage changes.",
          "Nothing changes until it's approved. A rejection needs a reason, which the maker can see.",
          "Every request and decision is kept in Activity.",
        ]}
      />

      <AnimatePresence>
        {dialog && (
          <Modal
            title={dialog.approve ? "Approve this request?" : "Reject this request?"}
            description={dialog.item.summary}
            size="sm"
            onClose={() => {
              setDialog(null);
              setReason("");
            }}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button
                  variant={dialog.approve ? "primary" : "danger"}
                  disabled={!dialog.approve && reason.trim().length < 5}
                  onClick={() => finish(dialog.approve)}
                >
                  {dialog.approve ? "Approve" : "Reject"}
                </Button>
              </>
            }
          >
            {dialog.approve ? (
              <p className="text-sm text-ink-soft">
                Asked by {who(dialog.item.requestedBy)}. {RESULT[dialog.item.type]}
              </p>
            ) : (
              <Textarea
                label="Reason"
                required
                hint={`${who(dialog.item.requestedBy)} sees this.`}
                maxLength={200}
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

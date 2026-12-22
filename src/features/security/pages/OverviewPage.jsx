import { useState } from "react";
import { CircleCheck, LogOut, ShieldAlert } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { formatDateTime } from "../../../lib/formatters";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { Person } from "../../team/components/TeamParts";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { timeAgo } from "../../team/utils/team";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { SignInRules, SsoSection } from "../components/SignInRules";
import { ALERT_SEVERITY, BEHIND_THE_SCENES, CONTROL_GROUPS, MASKING_EXAMPLES } from "../data/securityConfig";
import { useSecurityAccess } from "../hooks/useSecurityAccess";
import { useSecurityStore } from "../stores/useSecurityStore";

// 14.1 Security overview (PR-373 to PR-381, PR-384, PR-016, PR-017, PR-019).
export default function OverviewPage() {
  const { userId, canManage } = useSecurityAccess();
  const alerts = useSecurityStore((state) => state.alerts);
  const reviewAlert = useSecurityStore((state) => state.reviewAlert);
  const members = useTeamStore((state) => state.members);
  const revokeSessions = useTeamStore((state) => state.revokeSessions);
  const connection = useStorageStore((state) => state.connection);
  const [ending, setEnding] = useState(null);
  const [notice, setNotice] = useState("");
  const [now] = useState(() => Date.now());

  const open = alerts.filter((item) => item.status === "Open");
  const signedIn = members.filter((member) => member.status === "Active" && member.sessions > 0);
  const who = (id) => members.find((member) => member.id === id)?.name ?? "someone";

  return (
    <div className="flex flex-col gap-5">
      {notice && <Alert tone="success">{notice}</Alert>}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
          <CircleCheck className="size-6 shrink-0 text-success" aria-hidden="true" />
          <div>
            <p className="font-semibold text-ink">Platform protections on</p>
            <p className="text-xs text-muted">11 controls, always active</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
          <ShieldAlert
            className={open.length ? "size-6 shrink-0 text-warning" : "size-6 shrink-0 text-success"}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-ink">
              {open.length ? `${open.length} alerts to review` : "No open alerts"}
            </p>
            <p className="text-xs text-muted">From the last 30 days</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
          <LogOut className="size-6 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <p className="font-semibold text-ink">
              {signedIn.reduce((sum, member) => sum + member.sessions, 0)} active sessions
            </p>
            <p className="text-xs text-muted">Across {signedIn.length} team members</p>
          </div>
        </div>
      </section>

      <Section title="Security alerts" description="Sent to Notifications too. Marking one as reviewed is recorded.">
        <ul className="-mx-5 -my-4 divide-y divide-line">
          {alerts.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start gap-3 px-5 py-4">
              <Badge tone={ALERT_SEVERITY[item.severity]}>{item.severity}</Badge>
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-medium text-ink">{item.title}</p>
                <p className="text-sm text-ink-soft">{item.detail}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatDateTime(item.at)}
                  {item.status === "Reviewed" && ` · Reviewed by ${who(item.reviewedBy)}`}
                </p>
              </div>
              {item.status === "Open" && canManage && (
                <Button size="sm" variant="outline" onClick={() => reviewAlert(item.id, userId)}>
                  Mark as reviewed
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <SignInRules canManage={canManage} userId={userId} />
        <SsoSection canManage={canManage} userId={userId} />
      </div>

      <Section
        title="Who is signed in"
        description="Ending someone's sessions signs them out on every device straight away."
      >
        {signedIn.length === 0 ? (
          <p className="text-sm text-muted">Nobody else is signed in.</p>
        ) : (
          <ul className="-mx-5 -my-4 divide-y divide-line">
            {signedIn.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <Person name={member.name} email={member.email} you={member.id === userId} />
                </div>
                <span className="w-28 text-sm text-ink-soft">
                  {member.sessions} {member.sessions === 1 ? "session" : "sessions"}
                </span>
                <span className="w-28 text-xs text-muted">{timeAgo(member.lastActiveAt, now)}</span>
                {canManage && member.id !== userId && (
                  <Button size="sm" variant="outline" onClick={() => setEnding(member)}>
                    End sessions
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="How your data is protected"
        description="These controls are always on. Nobody in your team, or at Octify, can turn them off."
      >
        <div className="flex flex-col gap-6">
          {CONTROL_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{group.title}</h3>
              <ul className="mt-2 grid gap-3 md:grid-cols-2">
                {group.items.map((item) => (
                  <li key={item.key} className="flex gap-3 rounded-xl border border-line p-3.5">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {item.title}
                        {item.optional && (
                          <span className="ml-2 text-xs font-normal text-muted">
                            {connection.provider ? "On, with your storage" : "With your own storage"}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-soft">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">How masked values look</h3>
            <dl className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {MASKING_EXAMPLES.map((item) => (
                <div key={item.label} className="rounded-xl bg-surface-muted/60 px-3.5 py-2.5">
                  <dt className="text-xs text-muted">{item.label}</dt>
                  <dd className="font-mono text-sm text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <FixedRules title="What Octify also does" items={BEHIND_THE_SCENES} />
        <FixedRules
          title="Certifications"
          items={[
            "Certifications are listed here only once an independent audit is formally complete. None are listed yet.",
          ]}
        />
      </div>

      <AnimatePresence>
        {ending && (
          <Modal
            title="End all sessions?"
            description={ending.name}
            size="sm"
            onClose={() => setEnding(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setEnding(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    revokeSessions(ending.id, userId);
                    setNotice(`${ending.name} was signed out on every device.`);
                    setEnding(null);
                  }}
                >
                  End sessions
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              They can sign in again straight away, unless their access is disabled.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

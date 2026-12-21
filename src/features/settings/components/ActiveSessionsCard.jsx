import { useState } from "react";
import { Laptop, Smartphone } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card, CardHeader } from "../../../components/ui/Card";
import { Modal } from "../../../components/ui/Modal";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { formatDateTime, maskValue } from "../../../lib/formatters";
import { DEMO_SESSIONS } from "../data/settingsDemo";
import { settingsMockService } from "../data/settingsMockService";
 
export function ActiveSessionsCard() {
  const [sessions, setSessions] = useState(DEMO_SESSIONS);
  const [pendingId, setPendingId] = useState(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const signOutOne = useAsyncAction(settingsMockService.signOutSession);
  const signOutOthers = useAsyncAction(settingsMockService.signOutOtherSessions);
  const others = sessions.filter((session) => !session.current);

  async function handleSignOut(id) {
    setPendingId(id);
    const result = await signOutOne.run(id);
    setPendingId(null);
    if (result.ok) setSessions((current) => current.filter((session) => session.id !== id));
  }

  async function handleSignOutOthers() {
    const result = await signOutOthers.run();
    if (result.ok) setSessions((current) => current.filter((session) => session.current));
    setConfirmAll(false);
  }

  return (
    <Card>
      <CardHeader
        title="Active sessions"
        description="Devices signed in to your account. Inactive sessions end automatically."
        action={
          others.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setConfirmAll(true)}>
              Sign out other devices
            </Button>
          )
        }
      />
      <ul className="divide-y divide-line">
        {sessions.map((session) => {
          const Icon = session.device === "mobile" ? Smartphone : Laptop;
          return (
            <li key={session.id} className="flex items-center gap-4 px-6 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-ink-soft">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {session.browser} on {session.os}
                  {session.current && <Badge tone="success">This device</Badge>}
                </p>
                <p className="text-xs text-muted">
                  {session.location} · IP {maskValue(session.ip, 5)} ·{" "}
                  {session.current ? "Active now" : `Last active ${formatDateTime(session.lastActive)}`}
                </p>
              </div>
              {!session.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger"
                  loading={pendingId === session.id}
                  onClick={() => handleSignOut(session.id)}
                >
                  Sign out
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {confirmAll && (
          <Modal
            size="sm"
            title="Sign out other devices?"
            description={`This ends ${others.length} other session${others.length === 1 ? "" : "s"}. You'll stay signed in here.`}
            onClose={() => setConfirmAll(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirmAll(false)}>
                  Cancel
                </Button>
                <Button variant="danger" loading={signOutOthers.loading} onClick={handleSignOutOthers}>
                  Sign out
                </Button>
              </>
            }
          />
        )}
      </AnimatePresence>
    </Card>
  );
}

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { formatDuration } from "../../../lib/formatters";
import { AUTH_CONFIG } from "../data/authConfig";
import { useIdleTimeout } from "../hooks/useIdleTimeout";
import { useAuthStore } from "../stores/useAuthStore";

// Warns before an inactive session ends, then signs the user out (PR-017).
export function SessionTimeoutModal() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const navigate = useNavigate();

  const endSession = useCallback(() => {
    signOut();
    navigate("/login", { replace: true, state: { reason: "timeout" } });
  }, [navigate, signOut]);

  const { warning, secondsLeft, stayActive } = useIdleTimeout({
    timeoutSeconds: AUTH_CONFIG.idleTimeoutSeconds,
    warningSeconds: AUTH_CONFIG.idleWarningSeconds,
    onTimeout: endSession,
    enabled: Boolean(user),
  });

  return (
    <AnimatePresence>
      {warning && (
        <Modal
          size="sm"
          title="Are you still there?"
          description="For your security, inactive sessions end automatically."
          onClose={stayActive}
          footer={
            <>
              <Button variant="outline" onClick={endSession}>
                Sign out
              </Button>
              <Button onClick={stayActive}>Stay signed in</Button>
            </>
          }
        >
          <p className="text-ink-soft">
            You'll be signed out in{" "}
            <span className="font-mono font-semibold text-ink" aria-live="polite">
              {formatDuration(secondsLeft)}
            </span>
            .
          </p>
        </Modal>
      )}
    </AnimatePresence>
  );
}

import { useCallback, useState } from "react";
import { useCountdown } from "../../../hooks/useCountdown";
import { AUTH_CONFIG } from "../data/authConfig";

export function useResendCode(sendCode, onSent) {
  const cooldown = useCountdown(AUTH_CONFIG.resendCooldownSeconds);
  const [resends, setResends] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const remainingResends = AUTH_CONFIG.maxResends - resends;
  const canResend = cooldown.isDone && remainingResends > 0 && !sending;

  const resend = useCallback(async () => {
    if (!canResend) return;
    setSending(true);
    setSent(false);
    try {
      await sendCode();
      setResends((count) => count + 1);
      setSent(true);
      cooldown.restart();
      onSent?.();
    } finally {
      setSending(false);
    }
  }, [canResend, cooldown, onSent, sendCode]);

  return {
    resend,
    canResend,
    sending,
    sent,
    cooldownRemaining: cooldown.remaining,
    remainingResends,
    limitReached: remainingResends <= 0,
  };
}

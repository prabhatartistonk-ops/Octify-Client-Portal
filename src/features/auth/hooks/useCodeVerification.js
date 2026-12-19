import { useCallback, useState } from "react";
import { useCountdown } from "../../../hooks/useCountdown";
import { AUTH_CONFIG } from "../data/authConfig";
import { AUTH_ERRORS, AuthError, getAuthErrorCode } from "../utils/authErrors";

export function useCodeVerification(verifyCode, { withExpiry = true } = {}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const expiry = useCountdown(withExpiry ? AUTH_CONFIG.codeExpirySeconds : 0);

  const locked = attempts >= AUTH_CONFIG.maxCodeAttempts;
  const expired = withExpiry && expiry.isDone;
  const attemptsLeft = Math.max(0, AUTH_CONFIG.maxCodeAttempts - attempts);

  const verify = useCallback(
    async (value = code) => {
      if (locked || verifying) return undefined;
      if (expired) {
        setError(new AuthError(AUTH_ERRORS.CODE_EXPIRED));
        return undefined;
      }
      setVerifying(true);
      setError(null);
      try {
        return await verifyCode(value);
      } catch (caught) {
        if (getAuthErrorCode(caught) === AUTH_ERRORS.INVALID_CODE) setAttempts((count) => count + 1);
        setError(caught);
        setCode("");
        return undefined;
      } finally {
        setVerifying(false);
      }
    },
    [code, expired, locked, verifyCode, verifying],
  );

  // A new code resets the timer and the error, but not the attempt count.
  const onNewCode = useCallback(() => {
    expiry.restart();
    setError(null);
    setCode("");
  }, [expiry]);

  const updateCode = useCallback((value) => {
    setCode(value);
    setError(null);
  }, []);

  return {
    code,
    setCode: updateCode,
    verify,
    verifying,
    error,
    locked,
    expired,
    attemptsLeft,
    expiresIn: expiry.remaining,
    onNewCode,
  };
}

import { useId } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { AUTH_CONFIG } from "../data/authConfig";
import { useCodeVerification } from "../hooks/useCodeVerification";
import { useResendCode } from "../hooks/useResendCode";
import { getAuthErrorMessage } from "../utils/authErrors";
import { CodeExpiry, ResendCode } from "./CodeStatus";
import { OtpInput } from "./OtpInput";

/*
  Shared 6-digit code form for email, phone and 2FA screens.
  verifyCode(code): resolves on success, throws AuthError on failure.
  sendCode(): optional; shows the resend control when given.
  lockedAction: what to show when the attempt limit is reached.
*/
export function CodeVerificationForm({
  verifyCode,
  sendCode,
  onVerified,
  withExpiry = true,
  submitLabel = "Verify",
  lockedAction,
}) {
  const statusId = useId();
  const form = useCodeVerification(verifyCode, { withExpiry });
  const resend = useResendCode(sendCode ?? (() => Promise.resolve()), form.onNewCode);

  async function submit(value) {
    const result = await form.verify(value);
    if (result) onVerified(result);
  }

  if (form.locked) {
    return (
      <Alert tone="danger" title="Too many wrong codes">
        For your security, this code can't be used any more.
        {lockedAction && <div className="mt-3">{lockedAction}</div>}
      </Alert>
    );
  }

  const isComplete = form.code.length === AUTH_CONFIG.codeLength;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(form.code);
      }}
      className="flex flex-col gap-5 short:gap-3.5"
    >
      <OtpInput
        value={form.code}
        onChange={form.setCode}
        onComplete={submit}
        disabled={form.expired}
        busy={form.verifying}
        invalid={Boolean(form.error)}
        autoFocus
        describedById={statusId}
      />

      <div id={statusId} className="flex flex-col gap-2">
        {form.error && (
          <Alert tone="danger">
            {getAuthErrorMessage(form.error)}{" "}
            {form.attemptsLeft < AUTH_CONFIG.maxCodeAttempts && `${form.attemptsLeft} attempts left.`}
          </Alert>
        )}
        {withExpiry && <CodeExpiry secondsLeft={form.expiresIn} expired={form.expired} />}
      </div>

      <Button type="submit" size="lg" fullWidth loading={form.verifying} disabled={!isComplete || form.expired}>
        {submitLabel}
      </Button>

      {sendCode && <ResendCode {...resend} />}
    </form>
  );
}

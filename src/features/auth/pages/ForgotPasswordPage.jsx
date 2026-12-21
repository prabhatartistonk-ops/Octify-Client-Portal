import { useState } from "react";
import { KeyRound, MailCheck } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { BackLink, DemoHints } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { ResendCode } from "../components/CodeStatus";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useResendCode } from "../hooks/useResendCode";
import { validateEmailField } from "../utils/validation";

// Shown after the request. The resend cooldown starts when this screen opens.
function ResetLinkSent({ email }) {
  const resend = useResendCode(() => authMockService.requestPasswordReset(email));
  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={MailCheck} tone="success" />}
      title="Check your inbox"
      description={
        <>
          If an account exists for <span className="font-semibold text-ink">{email}</span>, we've sent a link to reset
          your password. The link works once and expires after a short time.
        </>
      }
      footer={<BackLink />}
    >
      <ResendCode {...resend} />
      <DemoHints hints={DEMO_HINTS.reset} />
    </AuthLayout>
  );
}

// Request a reset link (PR-015). The reply is the same whether or not the email exists (PR-014).
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const request = useAsyncAction(authMockService.requestPasswordReset);

  async function handleSubmit(event) {
    event.preventDefault();
    const error = validateEmailField(email);
    setEmailError(error);
    if (error) return;
    const result = await request.run(email);
    if (result.ok) setSentTo(email.trim());
  }

  if (sentTo) return <ResetLinkSent email={sentTo} />;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={KeyRound} />}
      title="Forgot your password?"
      description="Enter your work email and we'll send you a link to reset it."
      footer={<BackLink />}
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3.5">
        <Input
          label="Work email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailError("");
          }}
          error={emailError}
          autoFocus
          required
        />
        <Button type="submit" size="lg" fullWidth loading={request.loading}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
}

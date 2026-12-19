import { Navigate, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { maskEmail } from "../../../lib/formatters";
import { DemoHints, TextLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { CodeVerificationForm } from "../components/CodeVerificationForm";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";

// Verify email by code or link (PR-012). Step 2 of sign-up.
export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const verification = useAuthStore((state) => state.verification);
  const markEmailVerified = useAuthStore((state) => state.markEmailVerified);

  if (!verification) return <Navigate to="/register" replace />;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={MailCheck} />}
      eyebrow="Step 2 of 3"
      title="Check your email"
      description={
        <>
          We sent a 6-digit code to <span className="font-semibold text-ink">{maskEmail(verification.email)}</span>.
          Enter it below, or open the link in the email.
        </>
      }
      footer={
        <>
          Wrong email? <TextLink to="/register">Change it</TextLink>
        </>
      }
    >
      <CodeVerificationForm
        verifyCode={authMockService.verifyEmailCode}
        sendCode={authMockService.resendCode}
        submitLabel="Verify email"
        onVerified={() => {
          markEmailVerified();
          navigate("/verify-phone");
        }}
        lockedAction={<TextLink to="/register">Start sign-up again</TextLink>}
      />
      <DemoHints hints={DEMO_HINTS.code} />
    </AuthLayout>
  );
}

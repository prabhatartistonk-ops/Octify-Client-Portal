import { Navigate, useNavigate } from "react-router-dom";
import { Smartphone } from "lucide-react";
import { DEMO_USER } from "../../../lib/demoData";
import { maskValue } from "../../../lib/formatters";
import { DemoHints, TextLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { CodeVerificationForm } from "../components/CodeVerificationForm";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";

// Verify phone by SMS code (PR-013). Last step of sign-up, then onboarding.
export default function VerifyPhonePage() {
  const navigate = useNavigate();
  const verification = useAuthStore((state) => state.verification);
  const completeSignIn = useAuthStore((state) => state.completeSignIn);

  if (!verification) return <Navigate to="/register" replace />;
  if (!verification.emailVerified) return <Navigate to="/verify-email" replace />;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={Smartphone} />}
      eyebrow="Step 3 of 3"
      title="Verify your phone"
      description={
        <>
          Enter the 6-digit code we sent by SMS to{" "}
          <span className="font-semibold text-ink">{maskValue(verification.phone, 4)}</span>.
        </>
      }
      footer={
        <>
          Wrong number? <TextLink to="/register">Change it</TextLink>
        </>
      }
    >
      <CodeVerificationForm
        verifyCode={authMockService.verifyPhoneCode}
        sendCode={authMockService.resendCode}
        submitLabel="Verify and continue"
        onVerified={() => {
          completeSignIn({ ...DEMO_USER, email: verification.email });
          navigate("/onboarding", { replace: true });
        }}
        lockedAction={<TextLink to="/register">Start sign-up again</TextLink>}
      />
      <DemoHints hints={DEMO_HINTS.code} />
    </AuthLayout>
  );
}

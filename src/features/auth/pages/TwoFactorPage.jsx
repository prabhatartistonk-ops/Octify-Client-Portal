import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { maskEmail } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { BackLink, DemoHints } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { CodeVerificationForm } from "../components/CodeVerificationForm";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";
import { getAuthErrorMessage } from "../utils/authErrors";

const METHOD_LABELS = { authenticator: "Authenticator app", email: "Email code" };

// Second sign-in step (PR-016): authenticator, email code or a recovery code.
export default function TwoFactorPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const twoFactor = useAuthStore((state) => state.twoFactor);
  const completeSignIn = useAuthStore((state) => state.completeSignIn);
  const [method, setMethod] = useState(twoFactor?.methods?.[0] ?? "authenticator");
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const recovery = useAsyncAction(authMockService.verifyTwoFactor);

  if (!twoFactor) return <Navigate to="/login" replace />;

  function finish({ user }) {
    completeSignIn(user);
    navigate(location.state?.from ?? "/dashboard", { replace: true });
  }

  async function submitRecovery(event) {
    event.preventDefault();
    if (!recoveryCode.trim()) return;
    const result = await recovery.run({ code: recoveryCode, useRecoveryCode: true });
    if (result.ok) finish(result.data);
  }

  const description = useRecovery
    ? "Enter one of the recovery codes you saved when you set up two-factor authentication. Each code works once."
    : method === "authenticator"
      ? "Open your authenticator app and enter the 6-digit code for Octify."
      : `We sent a 6-digit code to ${maskEmail(twoFactor.email)}.`;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={ShieldCheck} />}
      title="Two-factor authentication"
      description={description}
      footer={<BackLink />}
    >
      {useRecovery ? (
        <form noValidate onSubmit={submitRecovery} className="flex flex-col gap-5 short:gap-3.5">
          {recovery.error && <Alert tone="danger">{getAuthErrorMessage(recovery.error)}</Alert>}
          <Input
            label="Recovery code"
            name="recoveryCode"
            autoComplete="one-time-code"
            placeholder="XXXX-XXXX-XXXX"
            className="font-mono tracking-wider uppercase"
            value={recoveryCode}
            onChange={(event) => setRecoveryCode(event.target.value)}
            autoFocus
            required
          />
          <Button type="submit" size="lg" fullWidth loading={recovery.loading} disabled={!recoveryCode.trim()}>
            Verify recovery code
          </Button>
        </form>
      ) : (
        <>
          {twoFactor.methods.length > 1 && (
            <div
              role="tablist"
              aria-label="Verification method"
              className="mb-6 grid grid-cols-2 rounded-full short:mb-4 bg-surface-muted p-1"
            >
              {twoFactor.methods.map((option) => (
                <button
                  key={option}
                  role="tab"
                  aria-selected={method === option}
                  onClick={() => setMethod(option)}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-semibold text-muted transition-colors",
                    method === option && "bg-surface text-ink shadow-card",
                  )}
                >
                  {METHOD_LABELS[option]}
                </button>
              ))}
            </div>
          )}
          <CodeVerificationForm
            key={method}
            verifyCode={(code) => authMockService.verifyTwoFactor({ code, method })}
            sendCode={method === "email" ? authMockService.resendCode : undefined}
            withExpiry={method === "email"}
            submitLabel="Verify and sign in"
            onVerified={finish}
            lockedAction={<BackLink>Sign in again</BackLink>}
          />
        </>
      )}

      <button
        type="button"
        onClick={() => setUseRecovery((value) => !value)}
        className="mt-6 text-sm font-semibold text-brand-fg hover:underline"
      >
        {useRecovery ? "Use a verification code instead" : "Can't use your device? Use a recovery code"}
      </button>

      <DemoHints hints={DEMO_HINTS.twoFactor} />
    </AuthLayout>
  );
}

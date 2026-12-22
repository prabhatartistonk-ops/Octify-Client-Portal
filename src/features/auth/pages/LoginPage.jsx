import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { AuthDivider, DemoHints, TextLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";
import { SignInOptions } from "../components/SignInOptions";
import { AUTH_CONFIG } from "../data/authConfig";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";
import { AUTH_ERRORS, getAuthErrorCode, getAuthErrorMessage, getMessageForCode } from "../utils/authErrors";
import { validateEmailField } from "../utils/validation";

// Sign in (PR-014, PR-018). Errors never reveal whether an account exists.
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const startTwoFactor = useAuthStore((state) => state.startTwoFactor);
  const completeSignIn = useAuthStore((state) => state.completeSignIn);
  const [providerError, setProviderError] = useState(null);
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const signIn = useAsyncAction(authMockService.signIn);

  const lockedOut = failedAttempts >= AUTH_CONFIG.maxLoginAttempts;
  const timedOut = location.state?.reason === "timeout";

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      email: validateEmailField(values.email),
      password: values.password ? "" : "Enter your password.",
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setProviderError(null);
    const result = await signIn.run(values);
    if (!result.ok) {
      if (getAuthErrorCode(result.error) === AUTH_ERRORS.INVALID_CREDENTIALS) setFailedAttempts((count) => count + 1);
      return;
    }
    goToTwoFactor(result.data);
  }

  function goToTwoFactor({ email, methods }) {
    startTwoFactor({ email, methods });
    navigate("/two-factor", { state: { from: location.state?.from } });
  }

  function finishWithPasskey({ user }) {
    completeSignIn(user);
    navigate(location.state?.from ?? "/dashboard", { replace: true });
  }

  const error = providerError ?? signIn.error;
  const errorCode = error ? getAuthErrorCode(error) : null;

  return (
    <AuthLayout
      width="narrow"
      title="Welcome back"
      description="Sign in to your Octify workspace."
      footer={
        <>
          New to Octify? <TextLink to="/register">Create an account</TextLink>
        </>
      }
    >
      {timedOut && (
        <Alert tone="info" className="mb-6 short:mb-4">
          You were signed out after a period of inactivity. Sign in again to continue.
        </Alert>
      )}

      {lockedOut ? (
        <Alert tone="danger" title="Sign-in paused" className="mb-6 short:mb-4">
          {getMessageForCode(AUTH_ERRORS.TOO_MANY_ATTEMPTS)} You can also{" "}
          <TextLink to="/forgot-password">reset your password</TextLink>.
        </Alert>
      ) : (
        error && (
          <Alert tone="danger" className="mb-6 short:mb-4">
            {getAuthErrorMessage(error)}
            {errorCode === AUTH_ERRORS.ACCOUNT_LOCKED && (
              <>
                {" "}
                <TextLink to="/forgot-password">Reset password</TextLink>
              </>
            )}
          </Alert>
        )
      )}

      <SignInOptions
        disabled={lockedOut || signIn.loading}
        onStart={() => setProviderError(null)}
        onTwoFactor={goToTwoFactor}
        onSignedIn={finishWithPasskey}
        onError={setProviderError}
      />

      <AuthDivider />

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3.5">
        <Input
          label="Work email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={values.email}
          onChange={(event) => setField("email", event.target.value)}
          error={errors.email}
          disabled={lockedOut}
          required
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          labelAction={<TextLink to="/forgot-password">Forgot password?</TextLink>}
          value={values.password}
          onChange={(event) => setField("password", event.target.value)}
          error={errors.password}
          disabled={lockedOut}
          required
        />
        <Button type="submit" size="lg" fullWidth loading={signIn.loading} disabled={lockedOut}>
          Sign in
        </Button>
      </form>

      <DemoHints hints={DEMO_HINTS.login} />
    </AuthLayout>
  );
}

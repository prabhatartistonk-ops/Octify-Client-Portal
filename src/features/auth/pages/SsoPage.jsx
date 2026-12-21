import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, LoaderCircle } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { BackLink, DemoHints, TextLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";
import { AUTH_ERRORS, getAuthErrorCode, getAuthErrorMessage } from "../utils/authErrors";
import { validateEmailField } from "../utils/validation";

const REDIRECT_DELAY_MS = 1200;

// Single sign-on for enterprise companies (PR-019).
export default function SsoPage() {
  const navigate = useNavigate();
  const completeSignIn = useAuthStore((state) => state.completeSignIn);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [redirect, setRedirect] = useState(null);
  const sso = useAsyncAction(authMockService.startSso);

  // Demo only: stands in for the identity provider's redirect back to Octify.
  useEffect(() => {
    if (!redirect) return undefined;
    const timer = setTimeout(() => {
      completeSignIn(redirect.user);
      navigate("/dashboard", { replace: true });
    }, REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [completeSignIn, navigate, redirect]);

  async function handleSubmit(event) {
    event.preventDefault();
    const error = validateEmailField(email);
    setEmailError(error);
    if (error) return;
    const result = await sso.run(email);
    if (result.ok) setRedirect(result.data);
  }

  if (redirect) {
    return (
      <AuthLayout
        icon={<AuthStatusIcon icon={Building2} />}
        title="Redirecting you"
        description={`Taking you to ${redirect.provider} to finish signing in.`}
      >
        <p className="flex items-center gap-2 text-sm text-muted" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Please wait…
        </p>
      </AuthLayout>
    );
  }

  const notConfigured = sso.error && getAuthErrorCode(sso.error) === AUTH_ERRORS.SSO_NOT_CONFIGURED;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={Building2} />}
      title="Sign in with SSO"
      description="Use your company's single sign-on. Your access follows your company's rules and your Octify role."
      footer={<BackLink />}
    >
      {sso.error && (
        <Alert tone={notConfigured ? "warning" : "danger"} className="mb-6 short:mb-4">
          {getAuthErrorMessage(sso.error)}
          {notConfigured && (
            <>
              {" "}
              <TextLink to="/login">Sign in with password</TextLink>
            </>
          )}
        </Alert>
      )}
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
        <Button type="submit" size="lg" fullWidth loading={sso.loading}>
          Continue
        </Button>
      </form>
      <DemoHints hints={DEMO_HINTS.sso} />
    </AuthLayout>
  );
}

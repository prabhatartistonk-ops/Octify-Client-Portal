import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, KeyRound, LinkIcon } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { LoadingView } from "../../../components/ui/StatusViews";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { useResource } from "../../../hooks/useResource";
import { BackLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { PasswordInput } from "../components/PasswordInput";
import { PasswordStrength } from "../components/PasswordStrength";
import { authMockService } from "../data/authMockService";
import { AUTH_ERRORS, getAuthErrorCode } from "../utils/authErrors";
import { hasErrors, validateNewPassword } from "../utils/validation";

const LINK_TITLES = {
  [AUTH_ERRORS.LINK_EXPIRED]: "This reset link has expired",
  [AUTH_ERRORS.LINK_USED]: "This reset link was already used",
};

// Set a new password from a single-use, temporary link (PR-015).
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const link = useResource(authMockService.checkResetToken, token);
  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const reset = useAsyncAction(authMockService.resetPassword);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateNewPassword(values.password, values.confirmPassword);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    const result = await reset.run({ token, password: values.password });
    if (result.ok) setDone(true);
  }

  if (link.loading) {
    return (
      <AuthLayout title="Checking your link" description="One moment…">
        <LoadingView variant="lines" count={3} label="Checking reset link" />
      </AuthLayout>
    );
  }

  if (link.error) {
    const code = getAuthErrorCode(link.error);
    return (
      <AuthLayout
        icon={<AuthStatusIcon icon={LinkIcon} tone="warning" />}
        title={LINK_TITLES[code] ?? "This reset link isn't valid"}
        description="Reset links work once and expire after a short time. Request a new one to continue."
        footer={<BackLink />}
      >
        <Link to="/forgot-password" className={buttonClasses({ size: "lg", fullWidth: true })}>
          Request a new link
        </Link>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout
        icon={<AuthStatusIcon icon={CircleCheck} tone="success" />}
        title="Password updated"
        description="Your password has been changed. Sign in with your new password."
      >
        <Link to="/login" className={buttonClasses({ size: "lg", fullWidth: true })}>
          Sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={KeyRound} />}
      title="Set a new password"
      description="Choose a strong password you don't use anywhere else."
      footer={<BackLink />}
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3.5">
        <div>
          <PasswordInput
            label="New password"
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => setField("password", event.target.value)}
            error={errors.password}
            autoFocus
            required
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordInput
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(event) => setField("confirmPassword", event.target.value)}
          error={errors.confirmPassword}
          required
        />
        <Button type="submit" size="lg" fullWidth loading={reset.loading}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}

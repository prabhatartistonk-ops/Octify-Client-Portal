import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MailX, UserPlus } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { LoadingView } from "../../../components/ui/StatusViews";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { useResource } from "../../../hooks/useResource";
import { formatDate } from "../../../lib/formatters";
import { DemoHints } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { AuthStatusIcon } from "../components/AuthStatusIcon";
import { PasswordInput } from "../components/PasswordInput";
import { PasswordStrength } from "../components/PasswordStrength";
import { DEMO_HINTS } from "../data/authDemo";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";
import { getAuthErrorMessage } from "../utils/authErrors";
import { hasErrors, validateNewPassword } from "../utils/validation";

function InviteSummary({ invitation }) {
  return (
    <dl className="mb-8 grid gap-3 rounded-2xl border border-line bg-surface-muted/60 p-4 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Company</dt>
        <dd className="font-semibold text-ink">{invitation.company}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Role</dt>
        <dd>
          <Badge tone="brand">{invitation.role}</Badge>
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Workspaces</dt>
        <dd className="flex flex-wrap justify-end gap-1.5">
          {invitation.workspaces.map((workspace) => (
            <Badge key={workspace}>{workspace}</Badge>
          ))}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Expires</dt>
        <dd className="text-ink-soft">{formatDate(invitation.expiresAt)}</dd>
      </div>
    </dl>
  );
}

// Accept a team invitation and activate the account (PR-035).
export default function AcceptInvitePage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const completeSignIn = useAuthStore((state) => state.completeSignIn);
  const invite = useResource(authMockService.getInvitation, token);
  const [values, setValues] = useState({ name: "", password: "", acceptTerms: false });
  const [errors, setErrors] = useState({});
  const accept = useAsyncAction(authMockService.acceptInvitation);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateNewPassword(values.password);
    if (!values.name.trim()) nextErrors.name = "Enter your full name.";
    if (!values.acceptTerms) nextErrors.acceptTerms = "Accept the terms and privacy policy to continue.";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    const result = await accept.run({ token, name: values.name.trim(), password: values.password });
    if (!result.ok) return;
    completeSignIn(result.data.user);
    navigate("/dashboard", { replace: true });
  }

  if (invite.loading) {
    return (
      <AuthLayout title="Opening your invitation" description="One moment…">
        <LoadingView variant="lines" count={4} label="Loading invitation" />
      </AuthLayout>
    );
  }

  if (invite.error) {
    return (
      <AuthLayout
        icon={<AuthStatusIcon icon={MailX} tone="warning" />}
        title={getAuthErrorMessage(invite.error)}
        description="Invitations expire for security. Ask your company admin to send you a new one."
      >
        <Link to="/login" className={buttonClasses({ variant: "outline", size: "lg", fullWidth: true })}>
          Go to sign in
        </Link>
        <DemoHints hints={DEMO_HINTS.invite} />
      </AuthLayout>
    );
  }

  const invitation = invite.data;

  return (
    <AuthLayout
      icon={<AuthStatusIcon icon={UserPlus} />}
      title={`Join ${invitation.company} on Octify`}
      description={`${invitation.invitedBy} invited you. Set up your account to get started.`}
    >
      <InviteSummary invitation={invitation} />

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3.5">
        <Input label="Work email" type="email" name="email" value={invitation.email} readOnly disabled />
        <Input
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Your full name"
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
          error={errors.name}
          required
        />
        <div>
          <PasswordInput
            label="Create password"
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => setField("password", event.target.value)}
            error={errors.password}
            required
          />
          <PasswordStrength password={values.password} />
        </div>
        <Checkbox
          name="acceptTerms"
          checked={values.acceptTerms}
          onChange={(event) => setField("acceptTerms", event.target.checked)}
          error={errors.acceptTerms}
          label={
            <>
              I agree to Octify's <span className="font-semibold text-ink">Terms of Service</span> and{" "}
              <span className="font-semibold text-ink">Privacy Policy</span>.
            </>
          }
        />
        <Button type="submit" size="lg" fullWidth loading={accept.loading}>
          Join {invitation.company}
        </Button>
      </form>
      <DemoHints hints={DEMO_HINTS.invite} />
    </AuthLayout>
  );
}

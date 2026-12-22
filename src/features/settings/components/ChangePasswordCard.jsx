import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardFooter, CardHeader } from "../../../components/ui/Card";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { PasswordInput } from "../../auth/components/PasswordInput";
import { AUTH_ERRORS, getAuthErrorCode } from "../../auth/utils/authErrors";
import { hasErrors, validateNewPassword } from "../../auth/utils/validation";
import { settingsMockService } from "../data/settingsMockService";

const EMPTY = { currentPassword: "", password: "", confirmPassword: "" };

// Change password (PR-015).
export function ChangePasswordCard() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const change = useAsyncAction(settingsMockService.changePassword);
  const reset = useAsyncAction(settingsMockService.sendResetLink);
  const [resetSent, setResetSent] = useState(false);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
    setSaved(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateNewPassword(values.password, values.confirmPassword);
    if (!values.currentPassword) nextErrors.currentPassword = "Enter your current password.";
    else if (values.currentPassword === values.password)
      nextErrors.password = "Choose a password you haven't used here.";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    const result = await change.run(values);
    if (result.ok) {
      setValues(EMPTY);
      setSaved(true);
    } else if (getAuthErrorCode(result.error) === AUTH_ERRORS.INVALID_CREDENTIALS) {
      setErrors({ currentPassword: "Current password is incorrect." });
    }
  }

  const unexpectedError = change.error && getAuthErrorCode(change.error) !== AUTH_ERRORS.INVALID_CREDENTIALS;

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Card>
        <CardHeader title="Password" description="Use a strong password you don't use anywhere else." />
        <CardBody className="flex flex-col gap-5">
          {saved && <Alert tone="success">Password updated.</Alert>}
          {unexpectedError && <Alert tone="danger">Password couldn't be changed. Please try again.</Alert>}
          <PasswordInput
            label="Current password"
            name="currentPassword"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={(event) => setField("currentPassword", event.target.value)}
            error={errors.currentPassword}
            required
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordInput
              label="New password"
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => setField("password", event.target.value)}
              error={errors.password}
              required
            />
            <PasswordInput
              label="Confirm new password"
              name="confirmPassword"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) => setField("confirmPassword", event.target.value)}
              error={errors.confirmPassword}
              required
            />
          </div>
        </CardBody>
        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          {resetSent ? (
            <p className="text-xs text-success">We emailed you a single-use reset link. It works for 30 minutes.</p>
          ) : (
            <Button
              type="button"
              variant="link"
              className="text-sm"
              loading={reset.loading}
              onClick={async () => setResetSent((await reset.run()).ok)}
            >
              Forgot your current password?
            </Button>
          )}
          <Button type="submit" loading={change.loading}>
            Update password
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}

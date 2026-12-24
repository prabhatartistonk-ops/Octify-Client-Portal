import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { authMockService } from "../data/authMockService";
import { GoogleIcon } from "./ProviderIcons";

// Sign in with Google. The account is checked by Google, then the usual 2FA step follows.
export function SignInOptions({ disabled, onStart, onTwoFactor, onError }) {
  const [running, setRunning] = useState(false);

  async function start() {
    setRunning(true);
    onStart();
    try {
      onTwoFactor(await authMockService.signInWithProvider("google"));
    } catch (error) {
      onError(error);
      setRunning(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="lg"
      fullWidth
      onClick={start}
      loading={running}
      disabled={disabled}
      className="font-medium"
    >
      {!running && <GoogleIcon className="size-[18px] shrink-0" aria-hidden="true" />}
      Sign in with Google
    </Button>
  );
}

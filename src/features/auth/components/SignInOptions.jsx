import { useState } from "react";
import { Fingerprint, LoaderCircle } from "lucide-react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { cn } from "../../../lib/utils";
import { authMockService } from "../data/authMockService";
import { AppleIcon, GitHubIcon, GoogleIcon, MicrosoftIcon } from "./ProviderIcons";

const WIDE = [
  { id: "google", label: "Sign in with Google", icon: GoogleIcon },
  { id: "passkey", label: "Sign in with Passkey", icon: Fingerprint },
];

const COMPACT = [
  { id: "microsoft", label: "Sign in with Microsoft", icon: MicrosoftIcon },
  { id: "github", label: "Sign in with GitHub", icon: GitHubIcon },
  { id: "apple", label: "Sign in with Apple", icon: AppleIcon },
];

function OptionButton({ option, compact, busy, disabled, onClick }) {
  const Icon = option.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-label={compact ? option.label : undefined}
      title={compact ? option.label : undefined}
      className={cn(buttonClasses({ variant: "outline", size: "lg", fullWidth: true }), "font-medium")}
    >
      {busy ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      )}
      {!compact && option.label}
    </button>
  );
}

/*
  Google, Passkey, Microsoft, GitHub and Apple sign-in. One option runs at a time.
  Providers lead to the usual 2FA step; a passkey signs in directly.
*/
export function SignInOptions({ disabled, onStart, onTwoFactor, onSignedIn, onError }) {
  const [running, setRunning] = useState(null);

  async function start(id) {
    setRunning(id);
    onStart();
    try {
      if (id === "passkey") onSignedIn(await authMockService.signInWithPasskey());
      else onTwoFactor(await authMockService.signInWithProvider(id));
    } catch (error) {
      onError(error);
      setRunning(null);
    }
  }

  const button = (option, compact) => (
    <OptionButton
      key={option.id}
      option={option}
      compact={compact}
      busy={running === option.id}
      disabled={disabled || Boolean(running)}
      onClick={() => start(option.id)}
    />
  );

  return (
    <div className="flex flex-col gap-3 short:gap-2.5">
      {WIDE.map((option) => button(option))}
      <div className="grid grid-cols-3 gap-3 short:gap-2.5">{COMPACT.map((option) => button(option, true))}</div>
    </div>
  );
}

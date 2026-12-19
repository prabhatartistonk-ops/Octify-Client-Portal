import { useState } from "react";
import { Check, Copy, Download, KeyRound, Mail, Smartphone } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../lib/utils";
import { OtpInput } from "../../auth/components/OtpInput";
import { AUTH_CONFIG } from "../../auth/data/authConfig";
import { getAuthErrorMessage } from "../../auth/utils/authErrors";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { DEMO_TWO_FACTOR } from "../data/settingsDemo";
import { settingsMockService } from "../data/settingsMockService";

const METHODS = [
  {
    id: "authenticator",
    icon: Smartphone,
    title: "Authenticator app",
    text: "Google Authenticator, Microsoft Authenticator or similar.",
  },
  { id: "email", icon: Mail, title: "Email code", text: "We email you a code each time you sign in." },
];

// Placeholder QR pattern until the API returns the real setup QR code.
function QrPlaceholder() {
  const cells = Array.from({ length: 121 }, (_, index) => (index * 7919) % 3 === 0 || index % 11 === 0 || index < 11);
  return (
    <div
      className="grid size-36 grid-cols-11 grid-rows-11 gap-0.5 rounded-xl border border-line bg-white p-2.5"
      aria-label="QR code for your authenticator app"
      role="img"
    >
      {cells.map((on, index) => (
        <span key={index} className={on ? "bg-black" : "bg-white"} />
      ))}
    </div>
  );
}

function RecoveryCodes({ codes }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  function download() {
    const blob = new Blob([`Octify recovery codes\n\n${codes.join("\n")}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "octify-recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface-muted p-4 font-mono text-sm">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" size="sm" onClick={copy}>
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" size="sm" onClick={download}>
          <Download className="size-4" />
          Download
        </Button>
      </div>
    </div>
  );
}

// Three steps: choose method, confirm a code, save recovery codes (PR-016).
export function TwoFactorSetupModal({ onClose, onEnabled }) {
  const [step, setStep] = useState("method");
  const [method, setMethod] = useState("authenticator");
  const [code, setCode] = useState("");
  const [savedCodes, setSavedCodes] = useState(false);
  const confirm = useAsyncAction(settingsMockService.confirmTwoFactor);
  const sendEmail = useAsyncAction(settingsMockService.sendTwoFactorEmailCode);

  async function goToCode() {
    if (method === "email") await sendEmail.run();
    setStep("code");
  }

  async function verify(value = code) {
    const result = await confirm.run(value);
    if (result.ok) setStep("recovery");
    else setCode("");
  }

  const footers = {
    method: (
      <>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={goToCode} loading={sendEmail.loading}>
          Continue
        </Button>
      </>
    ),
    code: (
      <>
        <Button variant="outline" onClick={() => setStep("method")}>
          Back
        </Button>
        <Button onClick={() => verify()} loading={confirm.loading} disabled={code.length !== AUTH_CONFIG.codeLength}>
          Verify
        </Button>
      </>
    ),
    recovery: (
      <Button disabled={!savedCodes} onClick={() => onEnabled(method)}>
        Done
      </Button>
    ),
  };

  return (
    <Modal title="Set up two-factor authentication" onClose={onClose} footer={footers[step]}>
      {step === "method" && (
        <div role="radiogroup" aria-label="Method" className="grid gap-3">
          {METHODS.map(({ id, icon: Icon, title, text }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={method === id}
              onClick={() => setMethod(id)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                method === id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-muted",
              )}
            >
              <Icon className="mt-0.5 size-5 text-brand-fg" aria-hidden="true" />
              <span>
                <span className="block font-semibold text-ink">{title}</span>
                <span className="block text-xs text-muted">{text}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {step === "code" && (
        <div className="flex flex-col gap-5">
          {method === "authenticator" ? (
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <QrPlaceholder />
              <div className="text-sm text-ink-soft">
                <p>Scan this QR code with your authenticator app, or enter the key manually:</p>
                <p className="mt-2 inline-flex items-center gap-2 rounded-lg bg-surface-muted px-3 py-1.5 font-mono text-xs text-ink">
                  <KeyRound className="size-3.5" aria-hidden="true" />
                  {DEMO_TWO_FACTOR.secret}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-soft">We sent a 6-digit code to your work email.</p>
          )}
          <OtpInput
            value={code}
            onChange={setCode}
            onComplete={verify}
            busy={confirm.loading}
            invalid={Boolean(confirm.error)}
            autoFocus
            label="Setup code"
          />
          {confirm.error && <Alert tone="danger">{getAuthErrorMessage(confirm.error)}</Alert>}
        </div>
      )}

      {step === "recovery" && (
        <div className="flex flex-col gap-4">
          <Alert tone="success" title="Two-factor authentication is on">
            Save these recovery codes somewhere safe. Each works once if you lose access to your device. They won't be
            shown again.
          </Alert>
          <RecoveryCodes codes={DEMO_TWO_FACTOR.recoveryCodes} />
          <Checkbox
            checked={savedCodes}
            onChange={(event) => setSavedCodes(event.target.checked)}
            label="I've saved my recovery codes"
          />
        </div>
      )}
    </Modal>
  );
}

import { useState } from "react";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { Modal } from "../../../components/ui/Modal";
import { useSecurityStore } from "../../security/stores/useSecurityStore";
import { DEMO_TWO_FACTOR } from "../data/settingsDemo";
import { RecoveryCodes } from "./TwoFactorSetupModal";
import { TwoFactorSetupModal } from "./TwoFactorSetupModal";

const METHOD_LABELS = { authenticator: "Authenticator app", email: "Email code" };

// Two-factor status and setup (PR-016). Can't be turned off when the company enforces it.
export function TwoFactorCard() {
  const [state, setState] = useState(DEMO_TWO_FACTOR);
  const [setupOpen, setSetupOpen] = useState(false);
  const [codesOpen, setCodesOpen] = useState(false);
  const [codesLeft, setCodesLeft] = useState(6);
  const enforced = useSecurityStore((state) => state.settings.enforceTwoFactor);
  const StatusIcon = state.enabled ? ShieldCheck : ShieldOff;

  return (
    <Card>
      <CardHeader
        title="Two-factor authentication"
        description="A second step at sign-in keeps your account safe even if your password leaks."
        action={
          state.enabled ? (
            <Badge tone="success" dot>
              On
            </Badge>
          ) : (
            <Badge tone="warning" dot>
              Off
            </Badge>
          )
        }
      />
      <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span
            className={
              state.enabled
                ? "grid size-10 place-items-center rounded-xl bg-success-soft text-success"
                : "grid size-10 place-items-center rounded-xl bg-warning-soft text-warning"
            }
          >
            <StatusIcon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold">{state.enabled ? METHOD_LABELS[state.method] : "Not set up"}</p>
            <p className="text-xs text-muted">
              {enforced ? "Required by your company. It can't be turned off." : "Recommended for every account."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setSetupOpen(true)}>
            {state.enabled ? "Change method" : "Set up"}
          </Button>
          {state.enabled && !enforced && (
            <Button
              variant="ghost"
              size="sm"
              className="text-danger"
              onClick={() => setState((current) => ({ ...current, enabled: false }))}
            >
              Turn off
            </Button>
          )}
        </div>
      </CardBody>
      {state.enabled && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
          <div>
            <p className="text-sm font-medium text-ink">Recovery codes</p>
            <p className="text-xs text-muted">
              {codesLeft} of 8 unused. Each works once if you lose your device. Making new ones stops the old ones
              working.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setCodesOpen(true)}>
            Make new codes
          </Button>
        </div>
      )}
      <AnimatePresence>
        {codesOpen && (
          <Modal
            title="Your new recovery codes"
            description="Save them now. They won't be shown again, and this change is recorded."
            onClose={() => {
              setCodesLeft(8);
              setCodesOpen(false);
            }}
            footer={
              <Button
                onClick={() => {
                  setCodesLeft(8);
                  setCodesOpen(false);
                }}
              >
                I've saved them
              </Button>
            }
          >
            <RecoveryCodes codes={DEMO_TWO_FACTOR.recoveryCodes} />
          </Modal>
        )}
        {setupOpen && (
          <TwoFactorSetupModal
            onClose={() => setSetupOpen(false)}
            onEnabled={(method) => {
              setState((current) => ({ ...current, enabled: true, method }));
              setSetupOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </Card>
  );
}

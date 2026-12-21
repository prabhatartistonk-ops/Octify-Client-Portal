import { useState } from "react";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { DEMO_TWO_FACTOR } from "../data/settingsDemo";
import { TwoFactorSetupModal } from "./TwoFactorSetupModal";

const METHOD_LABELS = { authenticator: "Authenticator app", email: "Email code" };

// Two-factor status and setup (PR-016). Can't be turned off when the company enforces it.
export function TwoFactorCard() {
  const [state, setState] = useState(DEMO_TWO_FACTOR);
  const [setupOpen, setSetupOpen] = useState(false);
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
              {state.enforcedByCompany
                ? "Required by your company. It can't be turned off."
                : "Recommended for every account."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setSetupOpen(true)}>
            {state.enabled ? "Change method" : "Set up"}
          </Button>
          {state.enabled && !state.enforcedByCompany && (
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
      <AnimatePresence>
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

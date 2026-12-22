import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { ENTERPRISE_FEATURES } from "../../team/data/teamConfig";
import { Section, Segmented, Switch } from "../../workflows/components/builder/parts";
import { IDLE_TIMEOUTS, SESSION_LENGTHS, SSO_STATUSES } from "../data/securityConfig";
import { useSecurityStore } from "../stores/useSecurityStore";

// Company sign-in rules (PR-016, PR-017): two-factor for everyone, allowed methods and session limits.
export function SignInRules({ canManage, userId }) {
  const settings = useSecurityStore((state) => state.settings);
  const saveSettings = useSecurityStore((state) => state.saveSettings);
  const members = useTeamStore((state) => state.members);
  const [values, setValues] = useState(settings);
  const [confirmOff, setConfirmOff] = useState(false);
  const [saved, setSaved] = useState(false);

  const active = members.filter((member) => member.status === "Active");
  const missing = active.filter((member) => !member.twoFactor);
  const dirty =
    ["enforceTwoFactor", "idleTimeout", "sessionLength"].some((key) => values[key] !== settings[key]) ||
    JSON.stringify(values.methods) !== JSON.stringify(settings.methods);
  const noMethod = !values.methods.authenticator && !values.methods.email;
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

  function save() {
    saveSettings(
      {
        enforceTwoFactor: values.enforceTwoFactor,
        methods: values.methods,
        idleTimeout: values.idleTimeout,
        sessionLength: values.sessionLength,
      },
      userId,
      values.enforceTwoFactor !== settings.enforceTwoFactor
        ? `${values.enforceTwoFactor ? "Required" : "Stopped requiring"} two-factor sign-in for the company`
        : "Changed the company sign-in rules",
    );
    setSaved(true);
  }

  return (
    <Section
      title="Sign-in rules for your company"
      description="Apply to everyone in your team."
      action={
        canManage && (
          <Button size="sm" disabled={!dirty || noMethod} onClick={save}>
            Save
          </Button>
        )
      }
    >
      <fieldset disabled={!canManage} className="flex flex-col gap-6">
        {saved && <Alert tone="success">Saved. New rules apply at each person's next sign-in.</Alert>}
        <div className="flex flex-col gap-3">
          <Switch
            label="Require two-factor sign-in"
            hint="Everyone must add a second step when signing in. People without it are asked to set it up next time."
            checked={values.enforceTwoFactor}
            onChange={(on) => (on ? set({ enforceTwoFactor: true }) : setConfirmOff(true))}
            disabled={!canManage}
          />
          <p className="text-sm text-ink-soft">
            {active.length - missing.length} of {active.length} active members have two-factor sign-in.
            {missing.length > 0 && (
              <span className="text-warning"> Not set up: {missing.map((member) => member.name).join(", ")}.</span>
            )}
          </p>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-ink">Allowed methods</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            <Checkbox
              label="Authenticator app"
              checked={values.methods.authenticator}
              onChange={(event) => set({ methods: { ...values.methods, authenticator: event.target.checked } })}
            />
            <Checkbox
              label="Email code"
              checked={values.methods.email}
              onChange={(event) => set({ methods: { ...values.methods, email: event.target.checked } })}
            />
          </div>
          {noMethod && <p className="mt-1.5 text-xs font-medium text-danger">Keep at least one method.</p>}
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Sign out after no activity for"
            options={IDLE_TIMEOUTS}
            value={values.idleTimeout}
            onChange={(idleTimeout) => set({ idleTimeout })}
            disabled={!canManage}
            menuClassName="w-full"
          />
          <Select
            label="Longest a sign-in lasts"
            options={SESSION_LENGTHS}
            value={values.sessionLength}
            onChange={(sessionLength) => set({ sessionLength })}
            disabled={!canManage}
            menuClassName="w-full"
          />
        </div>
      </fieldset>
      <AnimatePresence>
        {confirmOff && (
          <Modal
            title="Stop requiring two-factor sign-in?"
            size="sm"
            onClose={() => setConfirmOff(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirmOff(false)}>
                  Keep it required
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    set({ enforceTwoFactor: false });
                    setConfirmOff(false);
                  }}
                >
                  Stop requiring
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              People who already use it keep it, but new members could sign in with only a password. This is recorded in
              the audit log.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </Section>
  );
}

// Single sign-on for Enterprise companies (PR-016).
export function SsoSection({ canManage, userId }) {
  const sso = useSecurityStore((state) => state.settings.sso);
  const saveSso = useSecurityStore((state) => state.saveSso);
  const [values, setValues] = useState(sso);
  const [submitted, setSubmitted] = useState(false);
  const [testing, setTesting] = useState(false);
  const status = SSO_STATUSES[sso.status];

  let urlError = "";
  try {
    if (!values.metadataUrl.trim()) urlError = "Paste the metadata address from your identity provider.";
    else if (new URL(values.metadataUrl).protocol !== "https:") urlError = "Use an https:// address.";
  } catch {
    urlError = "Enter a full address, starting with https://";
  }

  function test() {
    setTesting(true);
    setTimeout(() => {
      saveSso({ status: "active" }, userId, "Tested single sign-on and switched it on");
      setTesting(false);
    }, 1500);
  }

  return (
    <Section
      title={
        <span className="flex items-center gap-2">
          Single sign-on <Badge tone="brand">Enterprise</Badge>
        </span>
      }
      description="Let your team sign in with your company's identity provider, like Okta, Microsoft Entra ID or Google."
      action={<Badge tone={status.tone}>{status.label}</Badge>}
    >
      {!ENTERPRISE_FEATURES ? (
        <p className="text-sm text-muted">Available on the Enterprise plan.</p>
      ) : (
        <fieldset disabled={!canManage} className="flex flex-col gap-5">
          <Segmented
            label="Protocol"
            group="sso-protocol"
            options={[
              { value: "saml", label: "SAML 2.0" },
              { value: "oidc", label: "OpenID Connect" },
            ]}
            value={values.protocol}
            onChange={(protocol) => setValues((current) => ({ ...current, protocol }))}
            disabled={!canManage}
          />
          <Input
            label={values.protocol === "saml" ? "Metadata address" : "Discovery address"}
            type="url"
            placeholder="https://"
            value={values.metadataUrl}
            onChange={(event) => setValues((current) => ({ ...current, metadataUrl: event.target.value }))}
            error={submitted ? urlError : ""}
          />
          <Input
            label="Email domain"
            hint="People with this email domain sign in through your provider."
            value={values.domain}
            onChange={(event) => setValues((current) => ({ ...current, domain: event.target.value }))}
          />
          {sso.status === "active" && (
            <Switch
              label="Only allow single sign-on"
              hint="Passwords stop working for this domain. Admins keep a password as a backup way in."
              checked={values.enforce}
              onChange={(enforce) => {
                setValues((current) => ({ ...current, enforce }));
                saveSso(
                  { enforce },
                  userId,
                  enforce ? "Required single sign-on" : "Allowed passwords alongside single sign-on",
                );
              }}
              disabled={!canManage}
            />
          )}
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSubmitted(true);
                  if (!urlError)
                    saveSso(
                      { ...values, status: sso.status === "active" ? "active" : "testing" },
                      userId,
                      "Changed the single sign-on settings",
                    );
                }}
              >
                Save
              </Button>
              {sso.status === "testing" && (
                <Button size="sm" loading={testing} onClick={test}>
                  Test sign-in
                </Button>
              )}
            </div>
          )}
          {sso.status === "testing" && (
            <p className="text-xs text-muted">
              Testing opens your provider's sign-in. Nothing changes for your team until the test passes.
            </p>
          )}
        </fieldset>
      )}
    </Section>
  );
}

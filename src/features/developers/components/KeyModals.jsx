import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_WORKSPACES } from "../../../lib/demoData";
import { useOnboardingStatus } from "../../onboarding/stores/useOnboardingStore";
import { CheckGroup, Segmented } from "../../workflows/components/builder/parts";
import { KEY_EXPIRY, KEY_PERMISSIONS } from "../data/devConfig";
import { useDevStore } from "../stores/useDevStore";
import { ipRangeError, maskedKey, newSecret, parseIpRanges } from "../utils/dev";
import { CopyButton } from "./DevParts";

const DAY = 24 * 60 * 60 * 1000;
const today = () => new Date().toISOString().slice(0, 10);
const labels = (ids) => KEY_PERMISSIONS.filter((item) => ids.includes(item.id)).map((item) => item.label);
const ids = (names) => KEY_PERMISSIONS.filter((item) => names.includes(item.label)).map((item) => item.id);

/*
  Shows a new secret once (PR-220). It can't be shown again, so closing needs the user to confirm they saved it.
*/
export function SecretModal({ title, secret, text, onClose }) {
  const [saved, setSaved] = useState(false);
  return (
    <Modal
      title={title}
      description="Copy it now. For your security it won't be shown again."
      onClose={() => saved && onClose()}
      footer={
        <Button onClick={onClose} disabled={!saved}>
          Done
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-muted/60 p-3">
          <code className="min-w-0 flex-1 font-mono text-[13px] break-all text-ink">{secret}</code>
          <CopyButton value={secret} />
        </div>
        <p className="flex items-start gap-2 rounded-xl bg-warning-soft px-3.5 py-3 text-sm text-warning">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {text}
        </p>
        <label className="flex items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={saved}
            onChange={(event) => setSaved(event.target.checked)}
            className="size-4 accent-brand"
          />
          I've saved it somewhere safe
        </label>
      </div>
    </Modal>
  );
}

// Create a key or change the settings of one (PR-219, PR-221, PR-230). Environment and workspace are fixed once made.
export function KeyFormModal({ keyItem, environment, workspace, onClose, onCreated }) {
  const createKey = useDevStore((state) => state.createKey);
  const updateKey = useDevStore((state) => state.updateKey);
  const keys = useDevStore((state) => state.keys);
  const productionReady = useOnboardingStatus() === "Production Active";
  const editing = Boolean(keyItem);
  const [values, setValues] = useState({
    name: keyItem?.name ?? "",
    environment: keyItem?.environment ?? environment,
    workspace: keyItem?.workspace ?? workspace,
    permissions: keyItem?.permissions ?? ["sessions:write", "sessions:read", "workflows:read"],
    expiry: keyItem ? (keyItem.expiresAt ? "custom" : "never") : "90",
    date: keyItem?.expiresAt ? keyItem.expiresAt.slice(0, 10) : "",
    ips: (keyItem?.ipRanges ?? []).join("\n"),
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };

  const save = () => {
    const next = {};
    const name = values.name.trim();
    if (!name) next.name = "Name the key after what uses it, such as Backend server.";
    else if (
      keys.some((key) => key.id !== keyItem?.id && !key.revokedAt && key.name.toLowerCase() === name.toLowerCase())
    )
      next.name = "Another active key has this name.";
    if (!values.permissions.length) next.permissions = "Choose at least one permission.";
    if (values.expiry === "custom" && (!values.date || values.date <= today()))
      next.date = "Choose a date after today.";
    const ranges = parseIpRanges(values.ips);
    const ipProblem = ranges.map(ipRangeError).find(Boolean);
    if (ipProblem) next.ips = ipProblem;
    if (values.environment === "production" && !productionReady)
      next.environment = "Production keys are available after your company reaches Production Active.";
    if (Object.keys(next).length) return setErrors(next);

    const expiresAt =
      values.expiry === "never"
        ? null
        : values.expiry === "custom"
          ? new Date(`${values.date}T23:59:59`).toISOString()
          : new Date(Date.now() + Number(values.expiry) * DAY).toISOString();
    setBusy(true);
    setTimeout(() => {
      if (editing) {
        updateKey(
          keyItem.id,
          { name, permissions: values.permissions, expiresAt, ipRanges: ranges },
          `Changed settings of ${name}`,
        );
        onClose();
      } else {
        const prefix = values.environment === "production" ? "oct_live_" : "oct_test_";
        const secret = newSecret(prefix);
        createKey(
          {
            name,
            environment: values.environment,
            workspace: values.workspace,
            prefix,
            permissions: values.permissions,
            expiresAt,
            ipRanges: ranges,
          },
          secret,
        );
        onCreated(secret);
      }
    }, 500);
  };

  return (
    <Modal
      title={editing ? `Edit ${keyItem.name}` : "Create API key"}
      description={editing ? maskedKey(keyItem) : "Keys work only in their own environment and workspace."}
      size="lg"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} loading={busy}>
            {editing ? "Save changes" : "Create key"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input
          label="Name"
          value={values.name}
          onChange={(event) => set({ name: event.target.value })}
          maxLength={50}
          error={errors.name}
          required
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Environment</p>
            <Segmented
              label="Environment"
              group="key-environment"
              disabled={editing}
              options={[
                { value: "sandbox", label: "Sandbox" },
                { value: "production", label: "Production" },
              ]}
              value={values.environment}
              onChange={(value) => set({ environment: value })}
            />
            <p className={errors.environment ? "mt-2 text-sm text-danger" : "mt-2 text-xs text-muted"}>
              {errors.environment ??
                (values.environment === "sandbox" ? "Can't reach production data." : "Can't reach sandbox data.")}
            </p>
          </div>
          <Select
            label="Workspace"
            options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
            value={values.workspace}
            onChange={(value) => set({ workspace: value })}
            disabled={editing}
            hint={editing ? "Fixed once the key is made." : undefined}
          />
        </div>
        <div>
          <CheckGroup
            label="Permissions"
            options={KEY_PERMISSIONS.map((item) => item.label)}
            values={labels(values.permissions)}
            onChange={(names) => set({ permissions: ids(names) })}
            columns={1}
          />
          <p className={errors.permissions ? "mt-1.5 text-sm text-danger" : "mt-1.5 text-xs text-muted"}>
            {errors.permissions ?? "Give each key only what it needs."}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Expires" options={KEY_EXPIRY} value={values.expiry} onChange={(expiry) => set({ expiry })} />
          {values.expiry === "custom" && (
            <Input
              label="Expiry date"
              type="date"
              min={today()}
              value={values.date}
              onChange={(event) => set({ date: event.target.value })}
              error={errors.date}
            />
          )}
        </div>
        <Textarea
          label="Allowed IP addresses"
          rows={3}
          value={values.ips}
          onChange={(event) => set({ ips: event.target.value })}
          error={errors.ips}
          hint="Optional. One address or range per line, such as 203.0.113.0/24. Empty means any address."
          className="font-mono"
        />
      </div>
    </Modal>
  );
}

// Rotation replaces the secret at once; the old one stops working (PR-221).
export function RotateKeyModal({ keyItem, onClose, onRotated }) {
  const rotateKey = useDevStore((state) => state.rotateKey);
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      title={`Rotate ${keyItem.name}?`}
      description={maskedKey(keyItem)}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={() => {
              setBusy(true);
              setTimeout(() => {
                const secret = newSecret(keyItem.prefix);
                rotateKey(keyItem.id, secret);
                onRotated(secret);
              }, 500);
            }}
          >
            Rotate key
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-soft">
        A new secret is made and the current one stops working straight away. Update every system that uses this key
        right after.
      </p>
    </Modal>
  );
}

// Revoking can't be undone, so the name must be typed (PRD 60.7).
export function RevokeKeyModal({ keyItem, onClose }) {
  const revokeKey = useDevStore((state) => state.revokeKey);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const match = typed.trim() === keyItem.name;
  return (
    <Modal
      title={`Revoke ${keyItem.name}?`}
      description={maskedKey(keyItem)}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={!match}
            loading={busy}
            onClick={() => {
              setBusy(true);
              setTimeout(() => {
                revokeKey(keyItem.id);
                onClose();
              }, 500);
            }}
          >
            Revoke key
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-ink-soft">
          Every request with this key will fail from now on. This can't be undone; you'd need to create a new key.
        </p>
        <Input
          label={`Type ${keyItem.name} to confirm`}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
        />
      </div>
    </Modal>
  );
}

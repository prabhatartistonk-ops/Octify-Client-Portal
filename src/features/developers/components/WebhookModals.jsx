import { useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { DEMO_WORKSPACES, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { useOnboardingStatus } from "../../onboarding/stores/useOnboardingStore";
import { CheckGroup, Segmented, Switch } from "../../workflows/components/builder/parts";
import { RETRY_POLICY, WEBHOOK_EVENTS } from "../data/devConfig";
import { useDevStore } from "../stores/useDevStore";
import { newSecret, webhookUrlError } from "../utils/dev";
import { CodeBlock, DeliveryBadge, HttpStatus } from "./DevParts";

const eventLabel = (id) => WEBHOOK_EVENTS.find((event) => event.id === id)?.label ?? id;

// Create or change a webhook endpoint (PR-231, PR-232, PR-240).
export function EndpointFormModal({ endpoint, environment, workspace, onClose, onCreated }) {
  const saveEndpoint = useDevStore((state) => state.saveEndpoint);
  const endpoints = useDevStore((state) => state.endpoints);
  const productionReady = useOnboardingStatus() === "Production Active";
  const editing = Boolean(endpoint);
  const [values, setValues] = useState({
    name: endpoint?.name ?? "",
    url: endpoint?.url ?? "",
    environment: endpoint?.environment ?? environment,
    workspace: endpoint?.workspace ?? workspace,
    events: endpoint?.events ?? ["session.approved", "session.rejected", "session.manual_review_required"],
    status: endpoint?.status ?? "Active",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };
  const groups = [...new Set(WEBHOOK_EVENTS.map((event) => event.group))];

  const save = () => {
    const next = {};
    const name = values.name.trim();
    if (!name) next.name = "Give the endpoint a name.";
    else if (endpoints.some((item) => item.id !== endpoint?.id && item.name.toLowerCase() === name.toLowerCase()))
      next.name = "Another endpoint has this name.";
    const urlError = webhookUrlError(values.url);
    if (urlError) next.url = urlError;
    else if (
      endpoints.some(
        (item) =>
          item.id !== endpoint?.id &&
          item.environment === values.environment &&
          item.url === values.url.trim() &&
          item.workspace === values.workspace,
      )
    )
      next.url = "This address already receives events for this workspace and environment.";
    if (!values.events.length) next.events = "Choose at least one event.";
    if (values.environment === "production" && !productionReady)
      next.environment = "Production endpoints are available after your company reaches Production Active.";
    if (Object.keys(next).length) return setErrors(next);
    setBusy(true);
    setTimeout(() => {
      const secret = newSecret("whsec_");
      const payload = {
        ...(endpoint ?? {}),
        name,
        url: values.url.trim(),
        environment: values.environment,
        workspace: values.workspace,
        events: values.events,
        status: values.status,
      };
      saveEndpoint(payload, secret);
      if (editing) onClose();
      else onCreated(secret);
    }, 500);
  };

  return (
    <Modal
      title={editing ? `Edit ${endpoint.name}` : "Add webhook endpoint"}
      description="Octify sends signed events to this address."
      size="lg"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} loading={busy}>
            {editing ? "Save changes" : "Add endpoint"}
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
        <Input
          label="Destination URL"
          type="url"
          placeholder="https://"
          value={values.url}
          onChange={(event) => set({ url: event.target.value })}
          error={errors.url}
          hint="Public https address. Internal and private network addresses are blocked."
          className="font-mono"
          required
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Environment</p>
            <Segmented
              label="Environment"
              group="endpoint-environment"
              disabled={editing}
              options={[
                { value: "sandbox", label: "Sandbox" },
                { value: "production", label: "Production" },
              ]}
              value={values.environment}
              onChange={(value) => set({ environment: value })}
            />
            {errors.environment && <p className="mt-2 text-sm text-danger">{errors.environment}</p>}
          </div>
          <Select
            label="Workspace"
            options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
            value={values.workspace}
            onChange={(value) => set({ workspace: value })}
            disabled={editing}
          />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">Events</p>
            <button
              type="button"
              onClick={() =>
                set({
                  events: values.events.length === WEBHOOK_EVENTS.length ? [] : WEBHOOK_EVENTS.map((event) => event.id),
                })
              }
              className="text-xs font-semibold text-brand-fg hover:underline"
            >
              {values.events.length === WEBHOOK_EVENTS.length ? "Clear all" : "Select all"}
            </button>
          </div>
          {groups.map((group) => {
            const items = WEBHOOK_EVENTS.filter((event) => event.group === group);
            return (
              <CheckGroup
                key={group}
                label={group}
                options={items.map((event) => event.label)}
                values={items.filter((event) => values.events.includes(event.id)).map((event) => event.label)}
                onChange={(labels) =>
                  set({
                    events: [
                      ...values.events.filter((id) => !items.some((event) => event.id === id)),
                      ...items.filter((event) => labels.includes(event.label)).map((event) => event.id),
                    ],
                  })
                }
              />
            );
          })}
          {errors.events && <p className="text-sm text-danger">{errors.events}</p>}
        </div>
        <Switch
          label="Send events"
          hint="Turn off to pause deliveries without deleting the endpoint."
          checked={values.status === "Active"}
          onChange={(on) => set({ status: on ? "Active" : "Disabled" })}
        />
      </div>
    </Modal>
  );
}

// Sends a test event, clearly marked as test data (PR-239).
export function TestEventModal({ endpoint, onClose }) {
  const addDelivery = useDevStore((state) => state.addDelivery);
  const [event, setEvent] = useState(endpoint.events[0]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const failing = endpoint.id === "wh_1";

  const send = () => {
    setBusy(true);
    setResult(null);
    setTimeout(() => {
      const delivery = {
        eventId: `evt_test_${Math.random().toString(36).slice(2, 8)}`,
        event,
        endpoint: endpoint.id,
        environment: endpoint.environment,
        resource: "ses_test_000",
        at: new Date().toISOString(),
        response: failing ? 500 : 200,
        responseMs: failing ? 2100 : 184,
        attempts: 1,
        status: failing ? "Failed" : "Delivered",
        nextRetryAt: null,
        test: true,
        replayOf: null,
      };
      addDelivery(delivery);
      setResult(delivery);
      setBusy(false);
    }, 900);
  };

  return (
    <Modal
      title="Send a test event"
      description={endpoint.url}
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Close
          </Button>
          <Button onClick={send} loading={busy} disabled={endpoint.status !== "Active"}>
            <FlaskConical className="size-4" aria-hidden="true" />
            Send test
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {endpoint.status !== "Active" && (
          <p className="text-sm text-warning">This endpoint is turned off. Turn it on to send a test.</p>
        )}
        <Select
          label="Event"
          options={endpoint.events.map((id) => ({ value: id, label: eventLabel(id), description: id }))}
          value={event}
          onChange={setEvent}
          hint={'The event carries "test": true and sample IDs, so your system can ignore it.'}
        />
        {result && (
          <div
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3 text-sm"
          >
            <span className="text-ink">
              {result.status === "Delivered" ? "Delivered" : "Your endpoint returned an error"} in {result.responseMs}{" "}
              ms
            </span>
            <HttpStatus code={result.response} />
          </div>
        )}
      </div>
    </Modal>
  );
}

export function RotateSigningSecretModal({ endpoint, onClose, onRotated }) {
  const rotateSigningSecret = useDevStore((state) => state.rotateSigningSecret);
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      title="Rotate signing secret?"
      description={endpoint.name}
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
                const secret = newSecret("whsec_");
                rotateSigningSecret(endpoint.id, secret);
                onRotated(secret);
              }, 500);
            }}
          >
            Rotate secret
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-soft">
        Events are signed with the new secret from now on. Update your signature check right after, or your system will
        reject them.
      </p>
    </Modal>
  );
}

export function DeleteEndpointModal({ endpoint, onClose, onDeleted }) {
  const deleteEndpoint = useDevStore((state) => state.deleteEndpoint);
  return (
    <Modal
      title={`Delete ${endpoint.name}?`}
      description={endpoint.url}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              deleteEndpoint(endpoint.id);
              onDeleted();
            }}
          >
            Delete endpoint
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-soft">No more events go to this address. Its delivery history stays in the log.</p>
    </Modal>
  );
}

// One delivery with its payload and attempts (PR-233, PR-237). Failed ones can be replayed (PR-238).
export function DeliveryModal({ delivery, endpoint, canReplay, onReplay, onClose }) {
  const payload = JSON.stringify(
    {
      id: delivery.eventId,
      type: delivery.event,
      created_at: delivery.at,
      environment: delivery.environment,
      resource_id: delivery.resource,
      data: delivery.event.startsWith("session")
        ? { session_id: delivery.resource, status: delivery.event.split(".")[1], workspace_id: endpoint?.workspace }
        : { company_id: "cmp_acme" },
      ...(delivery.test ? { test: true } : {}),
    },
    null,
    2,
  );
  const eligible = canReplay && delivery.status === "Failed";
  return (
    <Modal
      title={eventLabel(delivery.event)}
      description={`${delivery.eventId}${delivery.test ? " · test event" : ""}${delivery.replayOf ? " · replay" : ""}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {eligible && (
            <Button onClick={onReplay}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Replay event
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {[
            ["Status", <DeliveryBadge key="s" status={delivery.status} />],
            ["Response", <HttpStatus key="r" code={delivery.response} />],
            ["Endpoint", endpoint ? `${endpoint.name} · ${workspaceName(endpoint.workspace)}` : "Deleted endpoint"],
            ["Sent", formatDateTime(delivery.at)],
            ["Attempts", `${delivery.attempts} of ${RETRY_POLICY.attempts}`],
            ["Next retry", delivery.nextRetryAt ? formatDateTime(delivery.nextRetryAt) : "—"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-0.5 text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <CodeBlock label="Payload" code={payload} />
        <p className="text-xs text-muted">
          Sent with an <span className="font-mono">Octify-Signature</span> header (timestamp and signature). Payloads
          hold only what's needed: no document images, biometrics or customer details. A replay keeps the same event ID,
          so your system can spot duplicates.
        </p>
        {delivery.status === "Failed" && !canReplay && (
          <p className="text-sm text-muted">Only Admins and Developers can replay events.</p>
        )}
      </div>
    </Modal>
  );
}

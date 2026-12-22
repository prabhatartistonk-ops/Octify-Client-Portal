import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CircleCheck, FlaskConical, Lock, Play, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { collapse } from "../../../lib/motion";
import { cn } from "../../../lib/utils";
import { SessionStatusBadge } from "../../verifications/components/StatusBadges";
import { Section } from "../../workflows/components/builder/parts";
import { useWorkflows, workflowName } from "../../workflows/stores/useWorkflowsStore";
import { SANDBOX_LIMITS, SCENARIOS } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { MeterBar } from "../../../components/charts/MeterBar";

const SEPARATE = [
  "API keys",
  "Verification records",
  "Workflow settings",
  "Webhook events",
  "Storage",
  "Usage tracking",
];

// Wallet walk-through for the insufficient funds scenario (PR-261, TSAD wallet example).
const FUNDS_STEPS = [
  { balance: "$2.00", text: "A new $4 session is refused: the balance can't cover it." },
  { balance: "-$3.00", text: "A session already in progress finishes a $5 check and goes below zero." },
  { balance: "-$25.00", text: "Another in-progress charge reaches the -$25 limit. Checks pause before going further." },
  { balance: "$15.00", text: "A $40 top-up clears the $25 shortfall first. Sessions start again." },
];

/*
  10.8 Sandbox tools (PR-259 to PR-264): separate from production, simulated outcomes with test data, limits,
  and copying a workflow's settings to production without credentials or records.
*/
export default function SandboxPage() {
  const { environment, productionReady, canManage } = useDevContext();
  const workflows = useWorkflows().filter(
    (item) => item.type === "kyc" && ["Published", "Draft"].includes(item.status),
  );
  const endpoints = useDevStore((state) => state.endpoints);
  const simulations = useDevStore((state) => state.simulations);
  const transfers = useDevStore((state) => state.transfers);
  const addSimulation = useDevStore((state) => state.addSimulation);
  const addDelivery = useDevStore((state) => state.addDelivery);
  const [workflow, setWorkflow] = useState(workflows.find((item) => item.status === "Published")?.id ?? "");
  const [scenario, setScenario] = useState("success");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [copying, setCopying] = useState(false);

  const run = () => {
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      const info = SCENARIOS[scenario];
      const session = `ses_sim_${Math.random().toString(36).slice(2, 5)}`;
      const targets = endpoints.filter(
        (item) => item.environment === "sandbox" && item.status === "Active" && item.events.includes(info.event),
      );
      targets.forEach((endpoint) =>
        addDelivery({
          eventId: `evt_sim_${Math.random().toString(36).slice(2, 8)}`,
          event: info.event,
          endpoint: endpoint.id,
          environment: "sandbox",
          resource: info.event.startsWith("session") ? session : "cmp_acme",
          at: new Date().toISOString(),
          response: scenario === "webhook" ? 503 : 200,
          responseMs: scenario === "webhook" ? 10000 : 160,
          attempts: 1,
          status: scenario === "webhook" ? "Retrying" : "Delivered",
          nextRetryAt: scenario === "webhook" ? new Date(Date.now() + 60000).toISOString() : null,
          test: true,
          replayOf: null,
        }),
      );
      addSimulation({ scenario, workflow, session });
      setResult({ ...info, scenario, session, targets });
      setRunning(false);
    }, 1100);
  };

  return (
    <div className="flex flex-col gap-5">
      <Alert tone="warning" title="Test data only">
        Use made-up or approved test details. Don't enter real customers' documents, faces or contact details in
        sandbox.
      </Alert>
      {environment === "production" && (
        <Alert tone="info">
          You're in production. Sandbox tools always work on sandbox data, so nothing here touches production.
        </Alert>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section
            title="Simulate an outcome"
            description="Runs a sandbox session that ends the way you choose. It's marked as simulated everywhere."
          >
            <fieldset disabled={!canManage || running} className="flex flex-col gap-4">
              <Select
                label="Workflow"
                options={workflows.map((item) => ({
                  value: item.id,
                  label: item.name,
                  description: item.status === "Draft" ? "Draft: latest saved settings" : `Published v${item.version}`,
                }))}
                value={workflow}
                onChange={setWorkflow}
              />
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Outcome</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(SCENARIOS).map(([value, info]) => (
                    <label
                      key={value}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-60",
                        scenario === value ? "border-brand bg-brand-soft/40" : "border-line hover:bg-surface-muted/60",
                      )}
                    >
                      <input
                        type="radio"
                        name="scenario"
                        checked={scenario === value}
                        onChange={() => setScenario(value)}
                        className="size-4 accent-brand"
                      />
                      <span className="text-ink">{info.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button onClick={run} loading={running} disabled={!canManage || !workflow}>
                {!running && <Play className="size-4" aria-hidden="true" />}
                {running ? "Running…" : "Run simulation"}
              </Button>
              {!canManage && (
                <span className="text-sm text-muted">Only Admins and Developers can run simulations.</span>
              )}
            </div>

            <AnimatePresence initial={false}>
              {result && (
                <m.div {...collapse} className="overflow-hidden">
                  <div className="mt-5 rounded-xl border border-line p-4" aria-live="polite">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="info">Simulated</Badge>
                      <span className="font-mono text-sm text-ink">{result.session}</span>
                      <span className="ml-auto">
                        <SessionStatusBadge status={result.status} />
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-ink-soft">
                      {result.label} with {workflowName(workflow)}. No charge, and it isn't counted as production usage.
                    </p>
                    {result.scenario === "funds" ? (
                      <ol className="mt-3 flex flex-col gap-2">
                        {FUNDS_STEPS.map((step) => (
                          <li key={step.balance + step.text} className="flex items-start gap-3 text-sm">
                            <span className="w-16 shrink-0 font-mono text-[13px] font-semibold text-ink tabular-nums">
                              {step.balance}
                            </span>
                            <span className="text-ink-soft">{step.text}</span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    <p className="mt-3 text-sm text-ink-soft">
                      Webhook <span className="font-mono text-[13px]">{result.event}</span>{" "}
                      {result.targets.length
                        ? `sent to ${result.targets.map((item) => item.name).join(", ")}${result.scenario === "webhook" ? ", which didn't answer in time and will be retried" : ""}.`
                        : "not sent: no active sandbox endpoint listens for it."}{" "}
                      <Link
                        to="/developers/webhooks/deliveries"
                        className="font-semibold text-brand-fg hover:underline"
                      >
                        See deliveries
                      </Link>
                    </p>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </Section>

          <Section title="Recent simulations">
            {simulations.length ? (
              <ul className="-my-2 divide-y divide-line">
                {simulations.slice(0, 8).map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                    <FlaskConical className="size-4 text-muted" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-ink">{SCENARIOS[item.scenario]?.label}</span>
                      <span className="block text-xs text-muted">
                        {workflowName(item.workflow)} · <span className="font-mono">{item.session}</span> ·{" "}
                        {memberName(item.by) ?? "Your team"} · {formatDateTime(item.at)}
                      </span>
                    </span>
                    <SessionStatusBadge status={SCENARIOS[item.scenario]?.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No simulations yet.</p>
            )}
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          <Section title="Sandbox limits" description="This month. Sandbox use is never charged.">
            <ul className="flex flex-col gap-4">
              {SANDBOX_LIMITS.map((item) => {
                const share = Math.min(100, (item.used / item.limit) * 100);
                return (
                  <li key={item.label}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="text-ink">{item.label}</span>
                      <span className="text-xs text-muted tabular-nums">
                        {item.used.toLocaleString("en-US")} of {item.limit.toLocaleString("en-US")}
                      </span>
                    </div>
                    <MeterBar className="mt-1.5" label={item.label} value={share} max={100} warnAt={0.85} />
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section title="Separate from production">
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {SEPARATE.map((item) => (
                <li key={item} className="flex items-center gap-2 text-ink-soft">
                  <CircleCheck className="size-4 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Move a workflow to production" description="Copies its settings only.">
            {productionReady ? (
              <Button variant="outline" onClick={() => setCopying(true)} disabled={!canManage}>
                Copy to production
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <p className="flex items-start gap-2 text-sm text-muted">
                <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Available once your company reaches Production Active.
              </p>
            )}
            {transfers.length > 0 && (
              <ul className="mt-4 flex flex-col gap-1.5 border-t border-line pt-3 text-xs text-muted">
                {transfers.map((item) => (
                  <li key={item.id}>
                    {workflowName(item.workflow)} v{item.version} copied {formatDateTime(item.at)} by{" "}
                    {memberName(item.by) ?? "your team"}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>

      <AnimatePresence>
        {copying && (
          <CopyModal
            workflows={workflows.filter((item) => item.status === "Published")}
            onClose={() => setCopying(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// PR-264: settings are copied; credentials, records and sensitive data never are.
function CopyModal({ workflows, onClose }) {
  const addTransfer = useDevStore((state) => state.addTransfer);
  const [workflow, setWorkflow] = useState(workflows[0]?.id ?? "");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const chosen = workflows.find((item) => item.id === workflow);
  return (
    <Modal
      title={done ? "Copied to production" : "Copy a workflow to production"}
      description={
        done
          ? `${chosen.name} is a Draft in production. Review and publish it there.`
          : "Only published sandbox workflows can be copied."
      }
      onClose={() => !busy && onClose()}
      footer={
        done ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button
              loading={busy}
              disabled={!chosen}
              onClick={() => {
                setBusy(true);
                setTimeout(() => {
                  addTransfer(
                    { workflow, version: chosen.version },
                    `Copied ${chosen.name} v${chosen.version} to production as a draft`,
                  );
                  setBusy(false);
                  setDone(true);
                }, 700);
              }}
            >
              Copy as draft
            </Button>
          </>
        )
      }
    >
      {!done && (
        <div className="flex flex-col gap-5">
          <Select
            label="Workflow"
            options={workflows.map((item) => ({ value: item.id, label: `${item.name} · v${item.version}` }))}
            value={workflow}
            onChange={setWorkflow}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-ink">Copied</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-soft">
                {[
                  "Steps and step settings",
                  "Countries and documents",
                  "Rules and thresholds",
                  "Retries and session settings",
                  "Customer screens",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="size-4 text-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-ink">Never copied</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-soft">
                {[
                  "API keys and secrets",
                  "Webhook signing secrets",
                  "Verification records",
                  "Customer data",
                  "Test runs",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <X className="size-4 text-danger" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
      {done && (
        <p className="text-sm text-ink-soft">
          Nothing is live yet. Switch to production in the top bar to open it in Workflows. Production API keys and
          webhook endpoints are set up separately.
        </p>
      )}
    </Modal>
  );
}

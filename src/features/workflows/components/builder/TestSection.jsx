import { useState } from "react";
import { CircleCheck, FlaskConical, LoaderCircle, Play } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Alert } from "../../../../components/ui/Alert";
import { Button } from "../../../../components/ui/Button";
import { DEMO_USER, memberName } from "../../../../lib/demoData";
import { formatDateTime } from "../../../../lib/formatters";
import { collapse } from "../../../../lib/motion";
import { cn } from "../../../../lib/utils";
import { useWorkspaceStore } from "../../../../stores/useWorkspaceStore";
import { SessionStatusBadge as StatusBadge } from "../../../verifications/components/StatusBadges";
import { STEP_LIBRARY, TEST_OUTCOMES } from "../../data/workflowsConfig";
import { useTestRuns, useWorkflowsStore } from "../../stores/useWorkflowsStore";
import { Section } from "./parts";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Which step the simulated outcome stops at (PR-056). The rest of the steps run as passed.
function simulate(steps, outcome) {
  const keys = steps.map((entry) => entry.key);
  const stopAt = {
    failed: keys.find((key) => ["face", "liveness", "document"].includes(key)),
    review: keys.find((key) => ["ocr", "face", "address"].includes(key)),
    resubmission: keys.find((key) => key === "document"),
    expired: keys[Math.min(2, keys.length - 1)],
    provider: keys.find((key) => ["government", "document"].includes(key)),
  }[outcome];
  let stopped = false;
  return steps.map((entry) => {
    if (stopped) return { key: entry.key, result: "Not reached" };
    if (entry.key !== stopAt)
      return { key: entry.key, result: entry.mode === "Conditional" ? "Skipped (no rule matched)" : "Passed" };
    stopped = true;
    return {
      key: entry.key,
      result: {
        failed: "Failed",
        review: "Uncertain, sent to review",
        resubmission: "Image unreadable, asked again",
        expired: "Customer stopped here; session expired",
        provider: "Provider didn't respond; retried later",
      }[outcome],
    };
  });
}

/*
  7.12 Test a workflow (PR-056): sandbox only, so production records and the wallet are never touched.
  Pick an outcome, run it and read the step-by-step result. Recent runs are kept below.
*/
export function TestSection({ workflow, config, issues, canTest }) {
  const environment = useWorkspaceStore((state) => state.environment);
  const setEnvironment = useWorkspaceStore((state) => state.setEnvironment);
  const runs = useTestRuns(workflow.id);
  const addTestRun = useWorkflowsStore((state) => state.addTestRun);
  const [outcome, setOutcome] = useState("success");
  const [running, setRunning] = useState(false);
  const [latest, setLatest] = useState(null);
  const errors = issues.filter((issue) => issue.level === "error");
  const blocked = environment !== "sandbox" || !canTest || errors.length > 0;

  const run = async () => {
    setRunning(true);
    setLatest(null);
    await wait(900);
    const result = {
      id: `test_${Math.random().toString(36).slice(2, 8)}`,
      outcome,
      status: TEST_OUTCOMES[outcome].status,
      steps: simulate(config.steps, outcome),
      version: workflow.draft
        ? `v${workflow.draft.fromVersion + 1} draft`
        : workflow.version
          ? `v${workflow.version}`
          : "Draft",
      at: new Date().toISOString(),
      by: DEMO_USER.id,
    };
    addTestRun(workflow.id, result);
    setLatest(result);
    setRunning(false);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="flex flex-col gap-5">
        {environment !== "sandbox" && (
          <Alert
            tone="warning"
            title="Tests run in sandbox only"
            action={
              <Button size="sm" variant="outline" onClick={() => setEnvironment("sandbox")}>
                Switch to sandbox
              </Button>
            }
          >
            Test runs never create production records or charge the wallet.
          </Alert>
        )}
        {errors.length > 0 && (
          <Alert
            tone="danger"
            title={`Fix ${errors.length} ${errors.length === 1 ? "problem" : "problems"} before testing`}
          >
            Problems are listed on the tab where they are, and in the publish check.
          </Alert>
        )}
        {!canTest && <Alert tone="info">Your role can view tests but not run them.</Alert>}

        <Section
          title="Choose an outcome"
          description="Runs the current setup, including unpublished changes, with sandbox data."
        >
          <fieldset disabled={blocked || running} className="grid gap-2 sm:grid-cols-2">
            <legend className="sr-only">Outcome to simulate</legend>
            {Object.entries(TEST_OUTCOMES).map(([value, info]) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-60",
                  outcome === value ? "border-brand bg-brand-soft/40" : "border-line hover:bg-surface-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="testOutcome"
                  value={value}
                  checked={outcome === value}
                  onChange={() => setOutcome(value)}
                  className="size-4 accent-brand"
                />
                <span className="font-medium text-ink">{info.label}</span>
              </label>
            ))}
          </fieldset>
          <Button className="mt-4" onClick={run} loading={running} disabled={blocked}>
            {!running && <Play className="size-4" aria-hidden="true" />}
            {running ? "Running test…" : "Run test"}
          </Button>
        </Section>

        <AnimatePresence initial={false}>
          {(running || latest) && (
            <m.div {...collapse} className="overflow-hidden">
              <Section
                title="Result"
                description={latest ? `${TEST_OUTCOMES[latest.outcome].label} · ${latest.version}` : "Running…"}
                action={latest && <StatusBadge status={latest.status} />}
              >
                <ol className="flex flex-col gap-2" aria-live="polite">
                  {(latest?.steps ?? config.steps.map((entry) => ({ key: entry.key, result: null }))).map((item) => (
                    <li key={item.key} className="flex items-center gap-3 text-sm">
                      {item.result === null ? (
                        <LoaderCircle className="size-4 animate-spin text-muted" aria-hidden="true" />
                      ) : item.result === "Passed" ? (
                        <CircleCheck className="size-4 text-success" aria-hidden="true" />
                      ) : (
                        <span
                          className={cn(
                            "size-2 rounded-full",
                            item.result === "Not reached" || item.result.startsWith("Skipped")
                              ? "bg-line-strong"
                              : "bg-warning",
                          )}
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex-1 text-ink">{STEP_LIBRARY[item.key].label}</span>
                      <span className="text-right text-ink-soft">{item.result ?? "Waiting"}</span>
                    </li>
                  ))}
                </ol>
              </Section>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <Section title="Recent test runs" description="The last 10 runs of this workflow.">
        {runs.length ? (
          <ul className="-my-2 divide-y divide-line">
            {runs.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <FlaskConical className="size-4 shrink-0 text-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{TEST_OUTCOMES[item.outcome].label}</p>
                  <p className="text-xs text-muted">
                    {item.version} · {formatDateTime(item.at)} · {memberName(item.by)}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No tests yet.</p>
        )}
      </Section>
    </div>
  );
}

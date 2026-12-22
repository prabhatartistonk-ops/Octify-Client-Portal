import { Link } from "react-router-dom";
import { CircleAlert, CircleCheck, Lock, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Button } from "../../../../components/ui/Button";
import { SelectBase } from "../../../../components/ui/Select";
import { collapse } from "../../../../lib/motion";
import { cn } from "../../../../lib/utils";
import {
  CONDITION_ACTIONS,
  CONDITION_FIELDS,
  DECISION_SIGNALS,
  DEFAULT_DECISIONS,
  DEPENDENCY_TEXT,
  OPTION_TYPES,
  OUTCOMES,
  PLATFORM_RULES,
  STEP_LIBRARY,
  TECHNICAL_FAILURE,
  THRESHOLDS,
} from "../../data/workflowsConfig";
import { conditionValues } from "../../utils/validate";
import { NumberField, Section } from "./parts";
import { APPROVAL_NEEDS, DECISION_ORDER } from "../../../fraud/data/fraudConfig";
import { useFraudStore } from "../../../fraud/stores/useFraudStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../../components/ui/DataTable";

const newRule = () => ({
  id: `c_${Math.random().toString(36).slice(2, 7)}`,
  field: "",
  value: "",
  action: "",
  target: null,
});

/*
  7.6 Conditional logic (PR-050), 7.8 thresholds (PR-052), 7.9 decision rules (PR-053) and the step
  dependencies of 7.4 (PR-048). Problems show next to the rule that causes them.
*/
export function RulesSection({ workflow, config, issues, readOnly, onChange }) {
  const ruleIssues = issues.filter((issue) => issue.tab === "rules");
  const decisionIssues = ruleIssues.filter(
    (issue) =>
      !issue.message.startsWith("Rule ") &&
      !Object.values(THRESHOLDS).some((info) => issue.message.startsWith(info.label)),
  );
  const keys = config.steps.map((entry) => entry.key);
  const questions = config.steps.find((entry) => entry.key === "questionnaire")?.settings.questions ?? [];
  const answerable = questions.filter((question) => [...OPTION_TYPES, "yesno"].includes(question.type));
  const setRules = (conditions) => onChange({ ...config, conditions });
  const updateRule = (id, patch) =>
    setRules(config.conditions.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)));

  const fieldOptions = Object.entries(CONDITION_FIELDS)
    .filter(([key]) => key !== "answer" || answerable.length)
    .filter(([key]) => workflow.type === "kyc" || ["country", "risk", "answer"].includes(key))
    .map(([value, info]) => ({ value, label: info.label }));
  const stepTargets = config.steps
    .filter((entry) => !STEP_LIBRARY[entry.key].platform)
    .map((entry) => ({ value: entry.key, label: STEP_LIBRARY[entry.key].label, description: entry.mode }));

  return (
    <div className="flex flex-col gap-5">
      <Section
        title="Conditional logic"
        description="Change the journey for some customers. Rules that would loop forever or point at missing steps can't be published."
        action={
          !readOnly && (
            <Button size="sm" variant="outline" onClick={() => setRules([...config.conditions, newRule()])}>
              <Plus className="size-4" aria-hidden="true" />
              Add rule
            </Button>
          )
        }
      >
        {config.conditions.length === 0 ? (
          <p className="text-sm text-muted">No rules. Every customer follows the same steps.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {config.conditions.map((rule, index) => {
                const problems = ruleIssues.filter((issue) => issue.message.startsWith(`Rule ${index + 1}:`));
                const values =
                  rule.field === "answer"
                    ? answerable.map((question) => ({
                        value: question.id,
                        label: question.title || "Untitled question",
                      }))
                    : conditionValues(rule.field, config);
                const question = answerable.find((item) => item.id === rule.value?.question);
                return (
                  <m.li key={rule.id} {...collapse} className="overflow-hidden">
                    <fieldset
                      disabled={readOnly}
                      className={cn("rounded-xl border p-3", problems.length ? "border-danger/40" : "border-line")}
                    >
                      <legend className="sr-only">Rule {index + 1}</legend>
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="w-10 font-semibold text-muted">IF</span>
                        <SelectBase
                          aria-label={`Rule ${index + 1} condition`}
                          size="sm"
                          placeholder="Choose a condition"
                          options={fieldOptions}
                          value={rule.field}
                          onChange={(field) =>
                            updateRule(rule.id, {
                              field,
                              value: field === "answer" ? { question: "", equals: "" } : "",
                            })
                          }
                          className="w-fit"
                          menuClassName="w-64"
                        />
                        {rule.field && (
                          <SelectBase
                            aria-label={`Rule ${index + 1} value`}
                            size="sm"
                            placeholder="Choose"
                            options={values}
                            value={rule.field === "answer" ? rule.value?.question : rule.value}
                            onChange={(value) =>
                              updateRule(rule.id, {
                                value: rule.field === "answer" ? { question: value, equals: "" } : value,
                              })
                            }
                            className="w-fit max-w-full"
                            menuClassName="w-72"
                          />
                        )}
                        {rule.field === "answer" && question && (
                          <>
                            <span className="text-muted">is</span>
                            <SelectBase
                              aria-label={`Rule ${index + 1} answer`}
                              size="sm"
                              placeholder="Answer"
                              options={(question.type === "yesno" ? ["Yes", "No"] : question.options)
                                .filter(Boolean)
                                .map((option) => ({ value: option, label: option }))}
                              value={rule.value.equals}
                              onChange={(equals) => updateRule(rule.id, { value: { ...rule.value, equals } })}
                              className="w-fit"
                              menuClassName="w-56"
                            />
                          </>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="w-10 font-semibold text-muted">THEN</span>
                        <SelectBase
                          aria-label={`Rule ${index + 1} action`}
                          size="sm"
                          placeholder="Choose what happens"
                          options={Object.entries(CONDITION_ACTIONS)
                            .filter(([key]) => key !== "askQuestion" || questions.length)
                            .filter(([key]) => key !== "extraDocument" || keys.includes("document"))
                            .map(([value, label]) => ({ value, label }))}
                          value={rule.action}
                          onChange={(action) => updateRule(rule.id, { action, target: null })}
                          className="w-fit"
                          menuClassName="w-60"
                        />
                        {rule.action === "addStep" && (
                          <SelectBase
                            aria-label={`Rule ${index + 1} step`}
                            size="sm"
                            placeholder="Choose a step"
                            options={stepTargets}
                            value={rule.target}
                            onChange={(target) => updateRule(rule.id, { target })}
                            className="w-fit"
                            menuClassName="w-64"
                          />
                        )}
                        {rule.action === "askQuestion" && (
                          <SelectBase
                            aria-label={`Rule ${index + 1} question`}
                            size="sm"
                            placeholder="Choose a question"
                            options={questions.map((item) => ({
                              value: item.id,
                              label: item.title || "Untitled question",
                            }))}
                            value={rule.target}
                            onChange={(target) => updateRule(rule.id, { target })}
                            className="w-fit max-w-full"
                            menuClassName="w-72"
                          />
                        )}
                        {!readOnly && (
                          <button
                            type="button"
                            aria-label={`Delete rule ${index + 1}`}
                            onClick={() => setRules(config.conditions.filter((item) => item.id !== rule.id))}
                            className="ml-auto grid size-8 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                      {problems.length > 0 && (
                        <ul className="mt-2 flex flex-col gap-1 text-xs text-danger">
                          {problems.map((issue) => (
                            <li key={issue.message}>{issue.message.replace(`Rule ${index + 1}: `, "")}</li>
                          ))}
                        </ul>
                      )}
                    </fieldset>
                  </m.li>
                );
              })}
            </AnimatePresence>
          </ol>
        )}
      </Section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Section title="Thresholds" description="Limits for each check. Platform minimums can't be lowered.">
          <fieldset disabled={readOnly} className="grid gap-5 sm:grid-cols-2">
            {Object.entries(THRESHOLDS).map(([key, info]) => {
              const value = config.thresholds[key];
              const error =
                value == null
                  ? "Enter a value."
                  : value < info.min
                    ? `Platform minimum is ${info.min}${info.unit}.`
                    : value > info.max
                      ? `Highest allowed is ${info.max}${info.unit}.`
                      : null;
              return (
                <NumberField
                  key={key}
                  label={info.label}
                  value={value}
                  min={info.min}
                  max={info.max}
                  step={info.step}
                  unit={info.unit.trim() || undefined}
                  error={error}
                  hint={`${info.text} Platform minimum ${info.min}${info.unit}.`}
                  onChange={(next) => onChange({ ...config, thresholds: { ...config.thresholds, [key]: next } })}
                />
              );
            })}
          </fieldset>
          <p className="mt-4 text-xs text-muted">
            Risk level boundaries are set for the whole company in{" "}
            <Link to="/fraud/risk" className="font-semibold text-brand-fg hover:underline">
              Fraud &amp; Risk
            </Link>
            .
          </p>
        </Section>

        <Section title="Step dependencies" description="Some checks need information from an earlier step.">
          <ul className="flex flex-col gap-2.5">
            {Object.keys(DEPENDENCY_TEXT)
              .filter((key) => keys.includes(key))
              .map((key) => {
                const problem = issues.some((issue) => issue.step === key && issue.message === DEPENDENCY_TEXT[key]);
                return (
                  <li key={key} className="flex items-start gap-2.5 text-sm">
                    {problem ? (
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Missing" />
                    ) : (
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-label="Met" />
                    )}
                    <span className={problem ? "text-ink" : "text-ink-soft"}>{DEPENDENCY_TEXT[key]}</span>
                  </li>
                );
              })}
            {!Object.keys(DEPENDENCY_TEXT).some((key) => keys.includes(key)) && (
              <li className="text-sm text-muted">No step in this workflow depends on another.</li>
            )}
          </ul>
        </Section>
      </div>

      <DecisionOrder config={config} readOnly={readOnly} onChange={onChange} />

      <Section
        title="Decision rules"
        description="What each result leads to. Platform rules come first and can't be changed."
      >
        <ul className="mb-4 flex flex-col gap-1.5">
          {PLATFORM_RULES.map((rule) => (
            <li
              key={rule}
              className="flex items-center gap-2.5 rounded-lg bg-surface-muted/60 px-3 py-2 text-sm text-ink-soft"
            >
              <Lock className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
              {rule}
            </li>
          ))}
        </ul>
        <div className="-mx-5 overflow-x-auto">
          <Table className="w-full min-w-[520px] text-left text-sm">
            <THead className="text-xs text-muted">
              <Tr className="border-y border-line">
                <Th scope="col" className="px-5 py-2.5 font-medium">
                  When
                </Th>
                <Th scope="col" className="px-5 py-2.5 font-medium">
                  Then
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line">
              {DECISION_SIGNALS.map((signal) => {
                const unused = signal.step && !keys.includes(signal.step);
                return (
                  <Tr key={signal.id} className={unused ? "opacity-60" : undefined}>
                    <Td className="px-5 py-2.5 text-ink">
                      {signal.label}
                      {unused && (
                        <span className="block text-xs text-muted">
                          No effect: {STEP_LIBRARY[signal.step].label} isn't in the workflow
                        </span>
                      )}
                    </Td>
                    <Td className="px-5 py-2.5">
                      <SelectBase
                        aria-label={`Outcome when ${signal.label}`}
                        size="sm"
                        options={signal.options.map((value) => ({ value, label: OUTCOMES[value] }))}
                        value={config.decisions[signal.id] ?? DEFAULT_DECISIONS[signal.id]}
                        onChange={(value) =>
                          onChange({ ...config, decisions: { ...config.decisions, [signal.id]: value } })
                        }
                        disabled={readOnly}
                        className="w-48"
                      />
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </div>
        {decisionIssues.length > 0 && (
          <ul
            className={cn(
              "mt-4 flex flex-col gap-1.5 rounded-xl border px-3.5 py-3 text-sm",
              decisionIssues.some((issue) => issue.level === "error")
                ? "border-danger/25 bg-danger-soft"
                : "border-warning/25 bg-warning-soft",
            )}
          >
            {decisionIssues.map((issue) => (
              <li key={issue.message} className={issue.level === "error" ? "text-danger" : "text-warning"}>
                {issue.message}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

/*
  How the engine decides (PR-190 to PR-196): the fixed order rules run in, what automatic approval needs, the
  company fraud rules that also run, and what happens on technical failures.
*/
function DecisionOrder({ config, readOnly, onChange }) {
  const fraudRules = useFraudStore((state) => state.rules.filter((rule) => rule.status === "active").length);
  return (
    <Section
      title="How a decision is made"
      description="Runs in this order for every session. Octify is still validating the exact priority."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <ol className="flex flex-col gap-2">
          {DECISION_ORDER.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-ink-soft tabular-nums">
                {index + 1}
              </span>
              <span className="text-ink">{step}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Automatic approval needs all of these</p>
            <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5 text-sm text-ink-soft">
              {APPROVAL_NEEDS.map((need) => (
                <li key={need}>{need}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-ink-soft">
            {fraudRules} company fraud {fraudRules === 1 ? "rule also runs" : "rules also run"}.{" "}
            <Link to="/fraud/rules" className="font-semibold text-brand-fg hover:underline">
              Fraud rules
            </Link>
          </p>
          <SelectField
            label="When a service fails"
            value={config.technicalFailure ?? "retry"}
            disabled={readOnly}
            onChange={(technicalFailure) => onChange({ ...config, technicalFailure })}
          />
        </div>
      </div>
    </Section>
  );
}

function SelectField({ label, value, disabled, onChange }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>
      <SelectBase
        aria-label={label}
        options={Object.entries(TECHNICAL_FAILURE).map(([key, text]) => ({ value: key, label: text }))}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
      <p className="mt-1.5 text-xs text-muted">A technical failure is never counted as a failed identity check.</p>
    </div>
  );
}

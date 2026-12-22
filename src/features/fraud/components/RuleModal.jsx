import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { getCountry } from "../../../lib/countries";
import { cn } from "../../../lib/utils";
import { CheckGroup, NumberField, Segmented } from "../../workflows/components/builder/parts";
import { MARKETS } from "../../workflows/data/markets";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import {
  ATTEMPT_LIMITS,
  CHECK_RESULTS,
  CHECKS,
  CONSISTENCY_FIELDS,
  CONTEXT_KEYS,
  DUPLICATE_RECORDS,
  RISK_INDICATORS,
  RULE_ACTIONS,
  RULE_TYPES,
} from "../data/fraudConfig";
import { useFraudStore } from "../stores/useFraudStore";
import { describeCondition } from "../utils/fraud";

const DEFAULT_PARAMS = {
  risk: { indicator: "VPN or proxy" },
  check: { check: "face", result: "Failed" },
  attempts: { key: "device", count: 5, hours: 24 },
  duplicate: { record: "document" },
  mismatch: { field: "Name" },
  country: { country: "IN", check: "government" },
};

const options = (map) => Object.entries(map).map(([value, label]) => ({ value, label }));
const list = (items) => items.map((value) => ({ value, label: value }));

/*
  Create or change a fraud rule (PR-181). Every rule needs a plain reason, because flags must always say why
  (PR-182). Rules can only add friction: there's no approve action, so they can't bypass mandatory controls.
*/
export function RuleModal({ rule, onClose }) {
  const saveRule = useFraudStore((state) => state.saveRule);
  const rules = useFraudStore((state) => state.rules);
  const duplicateFace = useFraudStore((state) => state.settings.duplicateFace);
  const workflows = useWorkflows().filter((item) => item.type === "kyc" && item.status !== "Archived");
  const [values, setValues] = useState(
    rule ?? {
      name: "",
      type: "risk",
      params: DEFAULT_PARAMS.risk,
      action: "review",
      reason: "",
      workflows: "all",
      status: "active",
    },
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };
  const setParams = (patch) => set({ params: { ...values.params, ...patch } });
  const p = values.params;

  const save = () => {
    const next = {};
    const name = values.name.trim();
    if (!name) next.name = "Give the rule a name.";
    else if (rules.some((item) => item.id !== rule?.id && item.name.toLowerCase() === name.toLowerCase()))
      next.name = "Another rule has this name.";
    if (values.reason.trim().length < 10)
      next.reason = "Explain the reason in a short sentence. Reviewers see it on every flag.";
    if (values.type === "attempts") {
      if (p.count < ATTEMPT_LIMITS.count.min || p.count > ATTEMPT_LIMITS.count.max)
        next.count = `Between ${ATTEMPT_LIMITS.count.min} and ${ATTEMPT_LIMITS.count.max}.`;
      if (p.hours < ATTEMPT_LIMITS.hours.min || p.hours > ATTEMPT_LIMITS.hours.max)
        next.hours = `Between ${ATTEMPT_LIMITS.hours.min} and ${ATTEMPT_LIMITS.hours.max} hours.`;
    }
    if (values.workflows !== "all" && !values.workflows.length) next.workflows = "Choose at least one workflow.";
    if (Object.keys(next).length) return setErrors(next);
    setBusy(true);
    setTimeout(() => {
      saveRule({ ...values, name, reason: values.reason.trim() });
      onClose();
    }, 400);
  };

  return (
    <Modal
      title={rule ? `Edit ${rule.id}` : "New fraud rule"}
      description={
        rule
          ? `Saving creates v${rule.version + 1}. Past decisions keep the version they used.`
          : "Applies to new sessions once saved."
      }
      size="lg"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} loading={busy}>
            {rule ? "Save changes" : "Create rule"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input
          label="Rule name"
          value={values.name}
          onChange={(event) => set({ name: event.target.value })}
          maxLength={60}
          error={errors.name}
          required
        />

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">When</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(RULE_TYPES).map(([type, info]) => (
              <label
                key={type}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                  values.type === type ? "border-brand bg-brand-soft/40" : "border-line hover:bg-surface-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="ruleType"
                  checked={values.type === type}
                  onChange={() => set({ type, params: DEFAULT_PARAMS[type] })}
                  className="mt-0.5 size-4 accent-brand"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">{info.label}</span>
                  <span className="block text-xs text-muted">{info.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          {values.type === "risk" && (
            <Select
              label="Indicator"
              options={list(RISK_INDICATORS)}
              value={p.indicator}
              onChange={(indicator) => setParams({ indicator })}
            />
          )}
          {values.type === "check" && (
            <>
              <Select
                label="Check"
                options={options(CHECKS)}
                value={p.check}
                onChange={(check) => setParams({ check })}
              />
              <Select
                label="Result"
                options={list(CHECK_RESULTS)}
                value={p.result}
                onChange={(result) => setParams({ result })}
              />
            </>
          )}
          {values.type === "attempts" && (
            <>
              <Select
                label="Counted by"
                options={options(CONTEXT_KEYS)}
                value={p.key}
                onChange={(key) => setParams({ key })}
              />
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label="Sessions"
                  min={2}
                  max={50}
                  value={p.count}
                  onChange={(count) => setParams({ count })}
                  error={errors.count}
                />
                <NumberField
                  label="Within"
                  unit="hours"
                  min={1}
                  max={720}
                  value={p.hours}
                  onChange={(hours) => setParams({ hours })}
                  error={errors.hours}
                />
              </div>
            </>
          )}
          {values.type === "duplicate" && (
            <Select
              label="Detail"
              options={Object.entries(DUPLICATE_RECORDS).map(([value, label]) => ({
                value,
                label,
                disabled: value === "face" && !duplicateFace,
                description: value === "face" && !duplicateFace ? "Turn on duplicate face detection first" : undefined,
              }))}
              value={p.record}
              onChange={(record) => setParams({ record })}
              hint="Searched only inside your company, as set in duplicate checks."
            />
          )}
          {values.type === "mismatch" && (
            <Select
              label="Detail"
              options={list(CONSISTENCY_FIELDS)}
              value={p.field}
              onChange={(field) => setParams({ field })}
            />
          )}
          {values.type === "country" && (
            <>
              <Select
                label="Customer's country"
                options={MARKETS.filter((item) => item.available && getCountry(item.code)).map((item) => ({
                  value: item.code,
                  label: item.name,
                }))}
                value={p.country}
                onChange={(country) => setParams({ country })}
              />
              <Select
                label="Must pass"
                options={options(CHECKS)}
                value={p.check}
                onChange={(check) => setParams({ check })}
              />
            </>
          )}
        </div>

        <Select
          label="Then"
          options={Object.entries(RULE_ACTIONS).map(([value, info]) => ({ value, label: info.label }))}
          value={values.action}
          onChange={(action) => set({ action })}
          hint="Rules can't approve a session or skip a required check."
        />

        <Textarea
          label="Reason shown to reviewers"
          rows={2}
          maxLength={160}
          value={values.reason}
          onChange={(event) => set({ reason: event.target.value })}
          error={errors.reason}
          hint="Say what was found, not who the customer is. Customers never see it."
          required
        />

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Applies to</p>
          <Segmented
            label="Applies to"
            group="rule-scope"
            options={[
              { value: "all", label: "All workflows" },
              { value: "some", label: "Chosen workflows" },
            ]}
            value={values.workflows === "all" ? "all" : "some"}
            onChange={(value) => set({ workflows: value === "all" ? "all" : [] })}
          />
          {values.workflows !== "all" && (
            <div className="mt-3">
              <CheckGroup
                label="Workflows"
                options={workflows.map((item) => item.name)}
                values={workflows.filter((item) => values.workflows.includes(item.id)).map((item) => item.name)}
                onChange={(names) =>
                  set({ workflows: workflows.filter((item) => names.includes(item.name)).map((item) => item.id) })
                }
              />
              {errors.workflows && <p className="mt-1.5 text-sm text-danger">{errors.workflows}</p>}
            </div>
          )}
        </div>

        <p className="rounded-xl bg-surface-muted/60 px-3.5 py-3 text-sm text-ink-soft">
          <span className="font-medium text-ink">When</span> {describeCondition(values)}.{" "}
          <span className="font-medium text-ink">Then</span> {RULE_ACTIONS[values.action].label}.
        </p>
      </div>
    </Modal>
  );
}

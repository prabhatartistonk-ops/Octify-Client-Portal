import { useMemo, useState } from "react";
import { CirclePause, CirclePlay, Lock, PencilLine, Plus, Search, ShieldAlert, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDate } from "../../../lib/formatters";
import { FixedRules, Section, Segmented, Switch } from "../../workflows/components/builder/parts";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";
import { RuleModal } from "../components/RuleModal";
import { CONSISTENCY_FIELDS, CONTEXT_KEYS, FRAUD_SIGNALS, RULE_ACTIONS, RULE_TYPES } from "../data/fraudConfig";
import { useFraudStore } from "../stores/useFraudStore";
import { describeCondition } from "../utils/fraud";

const ALL = "all";

/*
  9.1 Fraud rules (PR-174 to PR-178, PR-181, PR-182): the company's rules on top of the platform's own checks,
  duplicate check settings, and what the platform collects. Every flag carries the rule's reason.
*/
export default function FraudRulesPage({ canEdit }) {
  const rules = useFraudStore((state) => state.rules);
  const settings = useFraudStore((state) => state.settings);
  const setRuleStatus = useFraudStore((state) => state.setRuleStatus);
  const deleteRule = useFraudStore((state) => state.deleteRule);
  const saveSettings = useFraudStore((state) => state.saveSettings);
  const [filters, setFilters] = useState({ status: ALL, action: ALL, type: ALL });
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);

  const rows = useMemo(
    () =>
      rules.filter(
        (rule) =>
          (filters.status === ALL || rule.status === filters.status) &&
          (filters.action === ALL || rule.action === filters.action) &&
          (filters.type === ALL || rule.type === filters.type) &&
          (!query.trim() ||
            `${rule.id} ${rule.name} ${rule.reason}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [rules, filters, query],
  );
  const active = rules.filter((rule) => rule.status === "active").length;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2.5 text-lg font-semibold">
              Fraud rules
              <span className="text-sm font-normal text-muted tabular-nums">
                {active} on · {rules.length - active} paused
              </span>
            </h2>
            <p className="text-sm text-muted">
              Run after the platform's own checks. They can add friction, never remove it.
            </p>
          </div>
          {canEdit && (
            <Button size="sm" onClick={() => setDialog({ type: "rule" })}>
              <Plus className="size-4" aria-hidden="true" />
              New rule
            </Button>
          )}
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Status"
            size="sm"
            prefix="Status"
            options={[
              { value: ALL, label: "All" },
              { value: "active", label: "On" },
              { value: "paused", label: "Paused" },
            ]}
            value={filters.status}
            onChange={(status) => setFilters((current) => ({ ...current, status }))}
            className="w-fit"
            menuClassName="w-40"
          />
          <SelectBase
            aria-label="When"
            size="sm"
            prefix="When"
            options={[
              { value: ALL, label: "Any" },
              ...Object.entries(RULE_TYPES).map(([value, info]) => ({ value, label: info.label })),
            ]}
            value={filters.type}
            onChange={(type) => setFilters((current) => ({ ...current, type }))}
            className="w-fit"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Then"
            size="sm"
            prefix="Then"
            options={[
              { value: ALL, label: "Any" },
              ...Object.entries(RULE_ACTIONS).map(([value, info]) => ({ value, label: info.label })),
            ]}
            value={filters.action}
            onChange={(action) => setFilters((current) => ({ ...current, action }))}
            className="w-fit"
            menuClassName="w-60"
          />
          <label className="relative w-full sm:ml-auto sm:w-60">
            <span className="sr-only">Search rules</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rule ID, name or reason"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <ShieldAlert className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{rules.length ? "No rules match" : "No fraud rules yet"}</p>
            <p className="max-w-sm text-sm text-muted">
              {rules.length
                ? "Try other filters."
                : "The platform's own checks still run. Add a rule to flag, review or reject more."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((rule) => (
              <li key={rule.id} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">{rule.id}</span>
                    <span className="text-sm font-semibold text-ink">{rule.name}</span>
                    {rule.status === "paused" && <Badge>Paused</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    <span className="text-muted">When</span> {describeCondition(rule)}{" "}
                    <span className="text-muted">then</span>{" "}
                    <Badge tone={RULE_ACTIONS[rule.action].tone}>{RULE_ACTIONS[rule.action].label}</Badge>
                  </p>
                  <p className="mt-1 text-xs text-muted">Reason: “{rule.reason}”</p>
                  <p className="mt-1 text-xs text-muted">
                    {rule.workflows === "all"
                      ? "All workflows"
                      : rule.workflows.map((id) => workflowName(id) ?? id).join(", ")}{" "}
                    · v{rule.version} · {formatDate(rule.updatedAt)} by {memberName(rule.updatedBy) ?? "your team"}
                  </p>
                </div>
                {canEdit && (
                  <ActionMenu
                    label={`Actions for ${rule.name}`}
                    items={[
                      { label: "Edit", icon: PencilLine, onSelect: () => setDialog({ type: "rule", rule }) },
                      rule.status === "active"
                        ? { label: "Pause", icon: CirclePause, onSelect: () => setRuleStatus(rule.id, "paused") }
                        : { label: "Turn on", icon: CirclePlay, onSelect: () => setRuleStatus(rule.id, "active") },
                      {
                        label: "Delete",
                        icon: Trash2,
                        danger: true,
                        onSelect: () => setDialog({ type: "delete", rule }),
                      },
                    ]}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col gap-5">
        <Section title="Duplicate checks" description="Looks for the same identity in other sessions.">
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-2 text-sm font-medium text-ink">Search in</p>
              <Segmented
                label="Search duplicates in"
                group="duplicate-scope"
                disabled={!canEdit}
                options={[
                  { value: "workspace", label: "This workspace" },
                  { value: "company", label: "Whole company" },
                ]}
                value={settings.duplicateScope}
                onChange={(duplicateScope) =>
                  saveSettings(
                    { ...settings, duplicateScope },
                    `Duplicate checks set to ${duplicateScope === "company" ? "every workspace in the company" : "each workspace on its own"}`,
                  )
                }
              />
              <p className="mt-2 text-xs text-muted">
                Reviewers only see matches in workspaces they can open. Retention and privacy rules still apply.
              </p>
            </div>
            <Switch
              label="Duplicate face detection"
              hint="Off by default. Turn on only where the law allows it for your customers."
              checked={settings.duplicateFace}
              onChange={(on) =>
                on
                  ? setDialog({ type: "face" })
                  : saveSettings({ ...settings, duplicateFace: false }, "Turned off duplicate face detection")
              }
              disabled={!canEdit}
            />
            <p className="flex items-start gap-2 text-xs text-muted">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Searching faces across other companies isn't available.
            </p>
          </div>
        </Section>

        <Section title="Signals the platform collects">
          <ul className="flex flex-col gap-2.5">
            {FRAUD_SIGNALS.map((signal) => (
              <li key={signal.label} className="text-sm">
                <p className="font-medium text-ink">{signal.label}</p>
                <p className="text-xs text-muted">{signal.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <FixedRules
          title="How flags work"
          items={[
            `Details compared across steps: ${CONSISTENCY_FIELDS.join(", ")}`,
            `Repeated activity is judged in context: ${Object.values(CONTEXT_KEYS).join(", ").toLowerCase()}`,
            "Every flag shows the reason written on its rule",
            "A risk flag alone never labels a person as a fraudster",
            "Rules can't approve a session or switch off mandatory checks",
          ]}
        />
      </div>

      <AnimatePresence>
        {dialog?.type === "rule" && <RuleModal rule={dialog.rule} onClose={() => setDialog(null)} />}
        {dialog?.type === "delete" && (
          <Modal
            title={`Delete ${dialog.rule.id}?`}
            description={dialog.rule.name}
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    deleteRule(dialog.rule.id);
                    setDialog(null);
                  }}
                >
                  Delete rule
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              New sessions stop using it. Decisions already made keep their reference to {dialog.rule.id} v
              {dialog.rule.version}. Pause it instead if you may need it again.
            </p>
          </Modal>
        )}
        {dialog?.type === "face" && (
          <Modal
            title="Turn on duplicate face detection?"
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    saveSettings({ ...settings, duplicateFace: true }, "Turned on duplicate face detection");
                    setDialog(null);
                  }}
                >
                  Turn on
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              Faces from new sessions are compared with earlier sessions in{" "}
              {settings.duplicateScope === "company" ? "your company" : "the same workspace"}. Confirm that this is
              legally allowed for your customers and covered by your privacy notice.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

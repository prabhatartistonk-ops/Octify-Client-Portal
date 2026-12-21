import { useState } from "react";
import { ArrowDown, ArrowUp, CircleAlert, GitBranch, GripVertical, Lock, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Badge } from "../../../../components/ui/Badge";
import { SPRING, tabContent } from "../../../../lib/motion";
import { cn } from "../../../../lib/utils";
import { CONDITION_FIELDS, STEP_CATEGORIES, STEP_LIBRARY } from "../../data/workflowsConfig";
import { defaultSettings } from "../../data/workflowsDemo";
import { STEP_ICONS } from "./stepIcons";
import { StepSettings } from "./StepSettings";
import { marketName } from "../../data/markets";

const MODE_TONE = { Mandatory: "brand", Optional: "neutral", Conditional: "warning" };

function conditionText(rule) {
  if (rule.field === "country") return `country is ${marketName(rule.value)}`;
  if (rule.field === "risk") return `risk is ${rule.value}`;
  if (rule.field === "uncertain") return `${STEP_LIBRARY[rule.value]?.label ?? "a check"} is uncertain`;
  if (rule.field === "answer") return "an answer matches";
  return CONDITION_FIELDS[rule.field]?.label.toLowerCase() ?? "a condition is met";
}

/*
  7.3 to 7.5: step library (left), the ordered steps (centre, drag or arrows to reorder) and the selected
  step's settings (right). Dependencies are checked live (PR-048).
*/
export function StepsSection({ workflow, config, issues, readOnly, onChange, onGoTo, initialStep }) {
  const [selected, setSelected] = useState(initialStep ?? config.steps[1]?.key ?? "consent");
  const [dragKey, setDragKey] = useState(null);
  const keys = config.steps.map((entry) => entry.key);
  const stepIssues = (key) => issues.filter((issue) => issue.step === key);
  const current = config.steps.find((entry) => entry.key === selected) ?? config.steps[0];

  const setSteps = (steps) => onChange({ ...config, steps });
  const move = (from, to) => {
    if (to < 1 || to >= config.steps.length || from < 1) return;
    const steps = [...config.steps];
    const [item] = steps.splice(from, 1);
    steps.splice(to, 0, item);
    setSteps(steps);
  };
  const add = (key) => {
    setSteps([...config.steps, { key, mode: "Mandatory", settings: defaultSettings(key) }]);
    setSelected(key);
  };
  const remove = (key) => {
    onChange({
      ...config,
      steps: config.steps.filter((entry) => entry.key !== key),
      conditions: config.conditions.filter((rule) => rule.target !== key),
    });
    setSelected("consent");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] 2xl:grid-cols-[16rem_minmax(0,1fr)_24rem]">
      {/* Library */}
      <aside
        aria-label="Step library"
        className="rounded-2xl border border-line bg-surface lg:row-span-2 2xl:row-span-1"
      >
        <h2 className="border-b border-line px-4 py-3 text-[15px] font-semibold">Step library</h2>
        <div className="flex flex-col gap-4 p-3">
          {STEP_CATEGORIES.map((category) => {
            const items = Object.entries(STEP_LIBRARY).filter(
              ([, info]) => info.category === category && info.types.includes(workflow.type),
            );
            if (!items.length) return null;
            return (
              <div key={category}>
                <p className="px-1 pb-1.5 text-xs text-muted">{category}</p>
                <ul className="flex flex-col gap-1">
                  {items.map(([key, info]) => {
                    const Icon = STEP_ICONS[key];
                    const added = keys.includes(key);
                    const restricted =
                      info.countries && !config.countries.some((code) => info.countries.includes(code));
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          disabled={readOnly || added || info.platform}
                          onClick={() => add(key)}
                          title={
                            restricted
                              ? `Only for ${info.countries.map((code) => marketName(code)).join(", ")}`
                              : undefined
                          }
                          className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors enabled:hover:bg-surface-muted disabled:cursor-default"
                        >
                          <Icon
                            className={cn("size-4 shrink-0", added ? "text-brand-fg" : "text-muted")}
                            aria-hidden="true"
                          />
                          <span className={cn("min-w-0 flex-1 truncate", added ? "text-ink" : "text-ink-soft")}>
                            {info.label}
                          </span>
                          {info.platform ? (
                            <Lock className="size-3.5 text-muted" aria-label="Always included" />
                          ) : added ? (
                            <span className="text-[11px] text-muted">Added</span>
                          ) : (
                            !readOnly && (
                              <Plus
                                className="size-4 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                                aria-hidden="true"
                              />
                            )
                          )}
                        </button>
                        {restricted && !added && (
                          <p className="px-2 pb-1 text-[11px] text-muted">
                            Only for {info.countries.map((code) => marketName(code)).join(", ")}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Canvas */}
      <section aria-label="Workflow steps" className="rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 className="text-[15px] font-semibold">Customer journey</h2>
          <p className="text-xs text-muted">{readOnly ? "View only" : "Drag or use the arrows to change the order"}</p>
        </header>
        <ol className="flex flex-col p-4 sm:p-5">
          {config.steps.map((entry, index) => {
            const info = STEP_LIBRARY[entry.key];
            const Icon = STEP_ICONS[entry.key];
            const problems = stepIssues(entry.key);
            const branches = config.conditions.filter((rule) => rule.action === "addStep" && rule.target === entry.key);
            const active = selected === entry.key;
            const locked = info.platform;
            return (
              <m.li
                key={entry.key}
                layout="position"
                transition={SPRING.snappy}
                className="relative flex gap-3 pb-3 last:pb-0"
                draggable={!readOnly && !locked}
                onDragStart={(event) => {
                  setDragKey(entry.key);
                  event.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(event) => {
                  if (!dragKey || locked) return;
                  event.preventDefault();
                  const from = keys.indexOf(dragKey);
                  if (from !== index) move(from, index);
                }}
                onDragEnd={() => setDragKey(null)}
              >
                {index < config.steps.length - 1 && (
                  <span className="absolute top-11 bottom-0 left-[19px] w-px bg-line" aria-hidden="true" />
                )}
                <span
                  className={cn(
                    "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border text-sm font-semibold transition-colors",
                    active ? "border-brand bg-brand text-on-brand" : "border-line-strong bg-surface text-ink-soft",
                  )}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors",
                    active ? "border-brand/50 bg-brand-soft/30" : "border-line hover:border-line-strong",
                    dragKey === entry.key && "opacity-60",
                  )}
                >
                  {!readOnly && !locked && (
                    <GripVertical
                      className="size-4 shrink-0 cursor-grab text-muted active:cursor-grabbing"
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(entry.key)}
                    aria-pressed={active}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <Icon className="size-[18px] shrink-0 text-muted" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink">{info.label}</span>
                        <Badge tone={MODE_TONE[entry.mode]}>{locked ? "Required by platform" : entry.mode}</Badge>
                        {problems.length > 0 && (
                          <CircleAlert className="size-4 text-danger" aria-label={`${problems.length} problem`} />
                        )}
                      </span>
                      {branches.length > 0 && (
                        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-warning">
                          <GitBranch className="size-3.5" aria-hidden="true" />
                          Added when {branches.map(conditionText).join(" or ")}
                        </span>
                      )}
                    </span>
                  </button>
                  {!readOnly && !locked && (
                    <span className="flex shrink-0 items-center">
                      <button
                        type="button"
                        aria-label={`Move ${info.label} up`}
                        disabled={index <= 1}
                        onClick={() => move(index, index - 1)}
                        className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${info.label} down`}
                        disabled={index === config.steps.length - 1}
                        onClick={() => move(index, index + 1)}
                        className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${info.label}`}
                        onClick={() => remove(entry.key)}
                        className="grid size-7 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </span>
                  )}
                </div>
              </m.li>
            );
          })}
          <li className="flex gap-3 pt-3">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-xs text-muted"
              aria-hidden="true"
            >
              End
            </span>
            <p className="self-center text-sm text-muted">
              Decision from the rules: approve, reject, manual review or resubmission.{" "}
              <button
                type="button"
                onClick={() => onGoTo("rules")}
                className="font-semibold text-brand-fg hover:underline"
              >
                Decision rules
              </button>
            </p>
          </li>
        </ol>
      </section>

      {/* Settings */}
      <aside
        aria-label="Step settings"
        className="rounded-2xl border border-line bg-surface lg:col-start-2 2xl:col-start-auto"
      >
        <h2 className="border-b border-line px-5 py-3 text-[15px] font-semibold">Step settings</h2>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div key={current.key} {...tabContent} className="p-5">
            <StepSettings
              entry={current}
              config={config}
              issues={stepIssues(current.key)}
              readOnly={readOnly}
              onGoTo={onGoTo}
              onConfigChange={onChange}
              onChange={(next) => setSteps(config.steps.map((entry) => (entry.key === next.key ? next : entry)))}
            />
          </m.div>
        </AnimatePresence>
      </aside>
    </div>
  );
}

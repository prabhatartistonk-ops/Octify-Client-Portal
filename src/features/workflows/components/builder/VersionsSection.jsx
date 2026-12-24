import { useMemo, useState } from "react";
import { ArrowRight, Eye, GitCompare } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../../components/ui/Badge";
import { Button } from "../../../../components/ui/Button";
import { Modal } from "../../../../components/ui/Modal";
import { SelectBase } from "../../../../components/ui/Select";
import { memberName } from "../../../../lib/demoData";
import { formatDateTime, formatNumber } from "../../../../lib/formatters";
import { useBusinessCases } from "../../../business/stores/useBusinessStore";
import { useRecords } from "../../../verifications/hooks/useRecords";
import { OUTCOMES, RETRIES, STEP_LIBRARY, THRESHOLDS } from "../../data/workflowsConfig";
import { compareConfigs } from "../../utils/compare";
import { Section } from "./parts";
import { marketName } from "../../data/markets";

/*
  7.13 Version history (PR-058): every published version stays readable, sessions keep the version they
  started on, and any two versions can be compared. Published versions can't be edited.
*/
export function VersionsSection({ workflow }) {
  const records = useRecords();
  const cases = useBusinessCases();
  const [viewing, setViewing] = useState(null);
  const versions = useMemo(() => [...workflow.versions].reverse(), [workflow.versions]);
  const [older, setOlder] = useState(versions[1]?.version ?? null);
  const [newer, setNewer] = useState(workflow.draft ? "draft" : (versions[0]?.version ?? null));

  const usage = useMemo(() => {
    const list = workflow.type === "kyb" ? cases : records;
    const counts = {};
    list
      .filter((item) => item.workflow === workflow.id)
      .forEach((item) => {
        counts[item.workflowVersion] = (counts[item.workflowVersion] ?? 0) + 1;
      });
    return counts;
  }, [records, cases, workflow]);

  const configOf = (value) =>
    value === "draft" ? workflow.draft?.config : versions.find((item) => item.version === Number(value))?.config;
  const options = [
    ...(workflow.draft ? [{ value: "draft", label: `v${workflow.draft.fromVersion + 1} draft (not published)` }] : []),
    ...versions.map((item) => ({
      value: item.version,
      label: `v${item.version}${item.version === workflow.version ? " (live)" : ""}`,
    })),
  ];
  const changes =
    older != null && newer != null && configOf(older) && configOf(newer)
      ? compareConfigs(configOf(older), configOf(newer))
      : null;

  if (!versions.length)
    return (
      <Section title="Version history">
        <p className="text-sm text-muted">Not published yet. Version 1 is created when you publish.</p>
      </Section>
    );

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <Section title="Version history" description="Sessions stay on the version they started with.">
        <ol className="-mx-5 -my-4 divide-y divide-line">
          {workflow.draft && (
            <li className="flex flex-wrap items-center gap-3 px-5 py-3.5">
              <span className="w-10 text-sm font-semibold text-ink">v{workflow.draft.fromVersion + 1}</span>
              <div className="min-w-0 flex-1">
                <Badge tone="warning">Draft</Badge>
                <p className="mt-1 text-xs text-muted">
                  Edited {formatDateTime(workflow.draft.updatedAt)} by {memberName(workflow.draft.updatedBy) ?? "you"}
                </p>
              </div>
            </li>
          )}
          {versions.map((item) => (
            <li key={item.version} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
              <span className="w-10 text-sm font-semibold text-ink">v{item.version}</span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
                  {item.note || "No note"}
                  {item.version === workflow.version && workflow.status === "Published" && (
                    <Badge tone="success" dot>
                      Live
                    </Badge>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Published {formatDateTime(item.publishedAt)} by {memberName(item.publishedBy) ?? "your team"} ·{" "}
                  {formatNumber(usage[item.version] ?? 0)} {workflow.type === "kyb" ? "cases" : "sessions"}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setViewing(item)}>
                <Eye className="size-4" aria-hidden="true" />
                View
              </Button>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Compare versions" description="See what changed between two versions.">
        <div className="flex flex-wrap items-center gap-2">
          <SelectBase
            aria-label="Older version"
            size="sm"
            options={options}
            value={older}
            onChange={setOlder}
            className="w-fit"
          />
          <ArrowRight className="size-4 text-muted" aria-hidden="true" />
          <SelectBase
            aria-label="Newer version"
            size="sm"
            options={options}
            value={newer}
            onChange={setNewer}
            className="w-fit"
          />
        </div>
        <div className="mt-4" aria-live="polite">
          {String(older) === String(newer) ? (
            <p className="text-sm text-muted">Choose two different versions.</p>
          ) : changes?.length ? (
            <ul className="flex flex-col gap-2">
              {changes.map((change) => (
                <li key={change} className="flex items-start gap-2 text-sm text-ink">
                  <GitCompare className="mt-0.5 size-4 shrink-0 text-brand-fg" aria-hidden="true" />
                  {change}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              No differences in steps, countries, rules, retries or session settings.
            </p>
          )}
        </div>
      </Section>

      <AnimatePresence>
        {viewing && (
          <Modal
            title={`${workflow.name} · v${viewing.version}`}
            description="Read only. Published versions can't be changed."
            size="lg"
            onClose={() => setViewing(null)}
            footer={
              <Button variant="outline" onClick={() => setViewing(null)}>
                Close
              </Button>
            }
          >
            <VersionSummary config={viewing.config} />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function VersionSummary({ config }) {
  const rows = [
    [
      "Steps",
      config.steps
        .map(
          (entry) =>
            `${STEP_LIBRARY[entry.key].label}${entry.mode === "Mandatory" ? "" : ` (${entry.mode.toLowerCase()})`}`,
        )
        .join(" → "),
    ],
    ["Countries", config.countries.map((code) => marketName(code)).join(", ") || "None"],
    ["Conditional rules", config.conditions.length ? `${config.conditions.length}` : "None"],
    [
      "Thresholds",
      Object.entries(THRESHOLDS)
        .map(([key, info]) => `${info.label} ${config.thresholds[key]}${info.unit}`)
        .join(" · "),
    ],
    ["When all checks pass", OUTCOMES[config.decisions.allPassed]],
    [
      "Retries",
      Object.entries(RETRIES)
        .map(([key, info]) => `${info.label} ${config.retries[key]}`)
        .join(" · "),
    ],
    [
      "Session",
      `Valid ${config.session.validityHours} hours · ${config.session.maxAttempts} attempts · ${config.session.resume ? "can resume" : "no resume"}`,
    ],
  ];
  return (
    <dl className="divide-y divide-line">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr]">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-sm text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { History } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { FixedRules, NumberField, Section } from "../../workflows/components/builder/parts";
import { RISK_BANDS, RISK_SOURCES } from "../data/fraudConfig";
import { useFraudStore } from "../stores/useFraudStore";
import { levelForScore, riskBandErrors } from "../utils/fraud";

const TONES = { Low: "success", Medium: "warning", High: "danger", Unknown: "neutral" };
const BAR = { Low: "bg-success", Medium: "bg-warning", High: "bg-danger" };
const EXAMPLE_SCORE = 58;

/*
  9.4 Risk settings (PR-183 to PR-188): the score boundaries between Low, Medium and High, checked by the
  platform. Each change makes a new version so earlier decisions can be traced to the values they used.
*/
export default function RiskSettingsPage({ canEdit }) {
  const versions = useFraudStore((state) => state.riskVersions);
  const saveRiskLevels = useFraudStore((state) => state.saveRiskLevels);
  const live = versions[0];
  const [values, setValues] = useState({ lowMax: live.lowMax, mediumMax: live.mediumMax });
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const errors = riskBandErrors(values);
  const dirty = values.lowMax !== live.lowMax || values.mediumMax !== live.mediumMax;
  const valid = !Object.keys(errors).length;
  const shown = valid ? values : live;
  const bands = [
    { level: "Low", from: 0, to: shown.lowMax },
    { level: "Medium", from: shown.lowMax + 1, to: shown.mediumMax },
    { level: "High", from: shown.mediumMax + 1, to: 100 },
  ];
  const exampleLevel = levelForScore(EXAMPLE_SCORE, shown);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <Section
          title="Risk levels"
          description={`Scores run from 0 to 100. Live version v${live.version}.`}
          action={
            canEdit && (
              <div className="flex items-center gap-2">
                {dirty && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setValues({ lowMax: live.lowMax, mediumMax: live.mediumMax })}
                  >
                    Undo
                  </Button>
                )}
                <Button size="sm" disabled={!dirty || !valid} onClick={() => setConfirming(true)}>
                  Save as v{live.version + 1}
                </Button>
              </div>
            )
          }
        >
          <div
            className="flex h-10 overflow-hidden rounded-xl"
            role="img"
            aria-label={bands.map((band) => `${band.level} ${band.from} to ${band.to}`).join(", ")}
          >
            {bands.map((band) => (
              <m.div
                key={band.level}
                layout
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                style={{ flexGrow: band.to - band.from + 1, flexBasis: 0 }}
                className={`${BAR[band.level]} grid place-items-center text-xs font-semibold text-white`}
              >
                <span className="truncate px-1">
                  {band.level} {band.from}–{band.to}
                </span>
              </m.div>
            ))}
          </div>
          <fieldset disabled={!canEdit} className="mt-5 grid gap-5 sm:grid-cols-2">
            {Object.entries(RISK_BANDS).map(([key, info]) => (
              <NumberField
                key={key}
                label={info.label}
                min={info.min}
                max={info.max}
                value={values[key]}
                error={errors[key]}
                hint={`Allowed: ${info.min} to ${info.max}.`}
                onChange={(next) => setValues((current) => ({ ...current, [key]: next }))}
              />
            ))}
          </fieldset>
          <p className="mt-4 text-sm leading-6 text-ink-soft">
            <Badge tone="neutral" dot className="mr-1.5 align-middle">
              Unknown
            </Badge>
            is used when there isn't enough information for a score. Missing information is never counted as Low risk.
          </p>
          <p className="mt-3 text-sm text-muted">
            What each level leads to (approve, review or reject) is set per workflow on its{" "}
            <Link to="/workflows" className="font-semibold text-brand-fg hover:underline">
              Rules tab
            </Link>
            .
          </p>
        </Section>

        <Section
          title="How a risk result looks"
          description="Every verification record shows the same parts. Example with these levels."
        >
          <div className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-ink">Risk</p>
              <Badge tone={TONES[exampleLevel]} dot>
                {exampleLevel} risk
              </Badge>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Score</dt>
                <dd className="text-ink">{EXAMPLE_SCORE} of 100</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Confidence</dt>
                <dd className="text-ink">87%</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">Main factors</dt>
                <dd className="text-ink">Document number used in another session · Connected through a VPN</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">Rule references</dt>
                <dd className="font-mono text-[13px] text-ink">
                  FR-103 v3 · FR-108 v1 · Risk levels v{dirty && valid ? live.version + 1 : live.version}
                </dd>
              </div>
            </dl>
          </div>
        </Section>
      </div>

      <div className="flex flex-col gap-5">
        <Section title="Version history" description="Decisions keep the version they used.">
          <ol className="-my-2 divide-y divide-line">
            {versions.map((item, index) => (
              <li key={item.version} className="py-2.5">
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <History className="size-3.5 text-muted" aria-hidden="true" />v{item.version}
                  {index === 0 && (
                    <Badge tone="success" dot>
                      Live
                    </Badge>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Low 0–{item.lowMax} · Medium {item.lowMax + 1}–{item.mediumMax} · High {item.mediumMax + 1}–100
                </p>
                {item.note && <p className="mt-0.5 text-xs text-muted">“{item.note}”</p>}
                <p className="mt-0.5 text-xs text-muted">
                  {formatDateTime(item.at)} · {memberName(item.by) ?? "Your team"}
                </p>
              </li>
            ))}
          </ol>
        </Section>
        <Section title="Where risk comes from">
          <ul className="flex flex-wrap gap-1.5">
            {RISK_SOURCES.map((source) => (
              <li key={source} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-ink-soft">
                {source}
              </li>
            ))}
          </ul>
        </Section>
        <FixedRules
          title="Good to know"
          items={[
            "A risk score isn't a guaranteed chance of fraud",
            "Each result shows its level, score where available, main factors, rule references and confidence",
            "The rules and versions behind every decision are recorded",
          ]}
        />
      </div>

      <AnimatePresence>
        {confirming && (
          <Modal
            title={`Save risk levels as v${live.version + 1}?`}
            size="sm"
            onClose={() => setConfirming(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    saveRiskLevels({ ...values, note: note.trim() });
                    setNote("");
                    setConfirming(false);
                  }}
                >
                  Save v{live.version + 1}
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <p className="text-sm text-ink-soft">
                New sessions use Low 0–{values.lowMax}, Medium {values.lowMax + 1}–{values.mediumMax} and High{" "}
                {values.mediumMax + 1}–100. Decisions already made keep v{live.version}.
              </p>
              <Input
                label="What changed"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={120}
                hint="Optional. Shown in the history."
              />
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

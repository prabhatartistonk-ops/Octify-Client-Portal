import { DECISION_SIGNALS, OUTCOMES, RETRIES, STEP_LIBRARY, THRESHOLDS } from "../data/workflowsConfig";
import { marketName } from "../data/markets";

const names = (codes) => codes.map((code) => marketName(code)).join(", ");

// Plain-language differences between two workflow versions (version compare, PR-058).
export function compareConfigs(older, newer) {
  const changes = [];
  const oldKeys = older.steps.map((entry) => entry.key);
  const newKeys = newer.steps.map((entry) => entry.key);
  newKeys.filter((key) => !oldKeys.includes(key)).forEach((key) => changes.push(`Added ${STEP_LIBRARY[key].label}`));
  oldKeys.filter((key) => !newKeys.includes(key)).forEach((key) => changes.push(`Removed ${STEP_LIBRARY[key].label}`));
  newer.steps.forEach((entry) => {
    const before = older.steps.find((item) => item.key === entry.key);
    if (before && before.mode !== entry.mode)
      changes.push(`${STEP_LIBRARY[entry.key].label}: ${before.mode} to ${entry.mode}`);
  });
  const shared = newKeys.filter((key) => oldKeys.includes(key));
  if (shared.join() !== oldKeys.filter((key) => newKeys.includes(key)).join())
    changes.push("Changed the order of steps");
  const added = newer.countries.filter((code) => !older.countries.includes(code));
  const removed = older.countries.filter((code) => !newer.countries.includes(code));
  if (added.length) changes.push(`Accepts ${names(added)}`);
  if (removed.length) changes.push(`No longer accepts ${names(removed)}`);
  Object.entries(THRESHOLDS).forEach(([key, info]) => {
    if (older.thresholds[key] !== newer.thresholds[key])
      changes.push(`${info.label}: ${older.thresholds[key]} to ${newer.thresholds[key]}`);
  });
  DECISION_SIGNALS.forEach((signal) => {
    if (older.decisions[signal.id] !== newer.decisions[signal.id])
      changes.push(
        `${signal.label}: ${OUTCOMES[older.decisions[signal.id]]} to ${OUTCOMES[newer.decisions[signal.id]]}`,
      );
  });
  Object.entries(RETRIES).forEach(([key, info]) => {
    if (older.retries[key] !== newer.retries[key])
      changes.push(`${info.label} retries: ${older.retries[key]} to ${newer.retries[key]}`);
  });
  if (older.conditions.length !== newer.conditions.length)
    changes.push(`Conditional rules: ${older.conditions.length} to ${newer.conditions.length}`);
  if (older.session.validityHours !== newer.session.validityHours)
    changes.push(`Session validity: ${older.session.validityHours} to ${newer.session.validityHours} hours`);
  return changes;
}

import { getCountry } from "../../../lib/countries";
import { CHECKS, CONTEXT_KEYS, DUPLICATE_RECORDS, LIST_TYPES, MIN_BAND_WIDTH, RISK_BANDS } from "../data/fraudConfig";

/*
  What each role may do here. PROPOSAL: the PRD only says "authorised users" (PR-181), so Admins and
  Managers change settings and others with menu access can view.
*/
export function getFraudAccess(role) {
  return { canEdit: ["Admin", "Manager"].includes(role) };
}

// One-line description of a rule's condition, in the words a reviewer sees.
export function describeCondition(rule) {
  const p = rule.params;
  switch (rule.type) {
    case "risk":
      return `${p.indicator} is detected`;
    case "check":
      return `${CHECKS[p.check]} ends as ${p.result}`;
    case "attempts":
      return `${CONTEXT_KEYS[p.key]} in ${p.count}+ sessions within ${p.hours} ${p.hours === 1 ? "hour" : "hours"}`;
    case "duplicate":
      return `${DUPLICATE_RECORDS[p.record]} was used in another session`;
    case "mismatch":
      return `${p.field} differs between steps`;
    case "country":
      return `Customer is from ${getCountry(p.country)?.name ?? p.country} and ${CHECKS[p.check]} isn't passed`;
    default:
      return "";
  }
}

// An entry is active until it's expired by hand or its expiry date passes.
export function entryStatus(entry, now = Date.now()) {
  if (entry.expiredAt) return "Expired";
  if (entry.expiresAt && new Date(entry.expiresAt).getTime() <= now) return "Expired";
  return "Active";
}

// Checks a list value against its type. Returns an error message or null.
export function listValueError(type, raw, list, editingId) {
  const value = raw.trim();
  if (!value) return "Enter a value.";
  const formats = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^\+\d[\d\s-]{6,18}$/,
    ip: /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$|^[0-9a-f:]+:[0-9a-f:]*$/i,
    document: /^[A-Za-z0-9-]{4,30}$/,
    device: /^[A-Za-z0-9_-]{4,64}$/,
    reference: /^[A-Za-z0-9_.-]{2,64}$/,
  };
  const hints = {
    email: "Enter a full email address.",
    phone: "Start with + and the country code.",
    ip: "Enter an IPv4 or IPv6 address.",
    document: "Letters, digits and hyphens only.",
    device: "Letters, digits, - and _ only.",
    reference: "Letters, digits, - _ and . only.",
  };
  if (!formats[type].test(value)) return hints[type];
  const normal = (text) => text.toLowerCase().replace(/\s/g, "");
  if (
    list.some(
      (item) =>
        item.id !== editingId &&
        item.type === type &&
        normal(item.value) === normal(value) &&
        entryStatus(item) === "Active",
    )
  )
    return `This ${LIST_TYPES[type].label.toLowerCase()} is already on the list.`;
  return null;
}

// The platform's checks on risk level boundaries (PR-185).
export function riskBandErrors({ lowMax, mediumMax }) {
  const errors = {};
  const { lowMax: low, mediumMax: medium } = RISK_BANDS;
  if (!Number.isInteger(lowMax) || lowMax < low.min || lowMax > low.max)
    errors.lowMax = `Whole number from ${low.min} to ${low.max}.`;
  if (!Number.isInteger(mediumMax) || mediumMax < medium.min || mediumMax > medium.max)
    errors.mediumMax = `Whole number from ${medium.min} to ${medium.max}.`;
  else if (!errors.lowMax && mediumMax - lowMax < MIN_BAND_WIDTH)
    errors.mediumMax = `Must be at least ${MIN_BAND_WIDTH} above the Low boundary (${lowMax + MIN_BAND_WIDTH} or more).`;
  else if (!errors.lowMax && 100 - mediumMax < 5) errors.mediumMax = "Leave at least 5 points for High risk.";
  return errors;
}

export function levelForScore(score, levels) {
  if (score == null) return "Unknown";
  if (score <= levels.lowMax) return "Low";
  if (score <= levels.mediumMax) return "Medium";
  return "High";
}

import { DOMAIN_TARGET, FIELD_LABELS, MIN_CONTRAST } from "../data/brandingConfig";
import { redirectProblem } from "../../workflows/utils/validate";

const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Shown rounded down, so a ratio just under the minimum never reads as passing.
export const ratioText = (ratio) => `${Math.floor(ratio * 10) / 10}:1`;

// Button text colour that reads best on the primary colour.
export const textOn = (hex) => (contrast(hex, "#ffffff") >= contrast(hex, "#111827") ? "#ffffff" : "#111827");

/*
  Problems that stop publishing (PR-290, PR-292): unreadable colours, a bad redirect or missing languages.
  Returns { field: message }.
*/
export function brandingErrors(brand) {
  const errors = {};
  if (!HEX.test(brand.primary)) errors.primary = "Use a 6-digit colour code, like #1D4ED8.";
  else if (contrast(brand.primary, textOn(brand.primary)) < MIN_CONTRAST)
    errors.primary = `Button text would be hard to read (${ratioText(contrast(brand.primary, textOn(brand.primary)))}). Pick a darker or lighter colour.`;
  if (!HEX.test(brand.secondary)) errors.secondary = "Use a 6-digit colour code, like #0F766E.";
  else if (contrast(brand.secondary, "#ffffff") < MIN_CONTRAST)
    errors.secondary = `Links would be hard to read on white (${ratioText(contrast(brand.secondary, "#ffffff"))}). Pick a darker colour.`;
  if (!brand.welcomeTitle.trim()) errors.welcomeTitle = "Add a title for the first screen.";
  if (!brand.languages.length) errors.languages = "Keep at least one language.";
  else if (!brand.languages.includes(brand.defaultLanguage))
    errors.defaultLanguage = "The default language must be one of the supported languages.";
  ["completion", "cancellation"].forEach((key) => {
    const problem = redirectProblem(brand.redirects[key]);
    if (problem) errors[`redirect_${key}`] = `This address can't be used: ${problem}`;
  });
  return errors;
}

// Names of the fields that differ between two versions.
export function changedFields(before, after) {
  return Object.keys(FIELD_LABELS)
    .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
    .map((key) => FIELD_LABELS[key]);
}

const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.){2,}[a-z]{2,}$/;

export function hostError(value) {
  const host = value.trim().toLowerCase();
  if (!host) return "Enter the address you want to use.";
  if (/^https?:\/\//.test(host) || host.includes("/")) return "Enter only the address, without https:// or a path.";
  if (!HOST.test(host)) return "Use a subdomain of a domain you own, like verify.yourcompany.com.";
  if (host.endsWith("octify.io")) return "Use a domain your company owns.";
  return "";
}

export const dnsRecords = (domain) => [
  { type: "CNAME", name: domain.host, value: DOMAIN_TARGET, purpose: "Sends customers to Octify" },
  { type: "TXT", name: `_octify-challenge.${domain.host}`, value: domain.token, purpose: "Proves you own the domain" },
];

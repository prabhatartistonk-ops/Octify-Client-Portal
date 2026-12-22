import { useDisplayStore } from "../stores/useDisplayStore";

// The person's regional formats from Settings > Display (PRD 62), unless a caller passes a locale.
const display = () => useDisplayStore.getState();
const DATE_LOCALES = { dmy: "en-GB", mdy: "en-US", iso: "sv-SE" };
const dateLocale = () => DATE_LOCALES[display().dateFormat] ?? "en-GB";
const dateParts = () =>
  display().dateFormat === "iso"
    ? { year: "numeric", month: "2-digit", day: "2-digit" }
    : { day: "2-digit", month: "short", year: "numeric" };

// Amounts are kept in the smallest currency unit (cents), as the TSAD requires.
export function formatMoney(minorUnits, currency = "USD", locale) {
  const code = display().currencyDisplay === "code";
  return new Intl.NumberFormat(locale ?? display().numberFormat, {
    style: "currency",
    currency,
    currencyDisplay: code ? "code" : "symbol",
  }).format(minorUnits / 100);
}

export function formatDate(value, locale) {
  if (!value) return "";
  return new Intl.DateTimeFormat(locale ?? dateLocale(), dateParts()).format(new Date(value));
}

export function formatDateTime(value, locale) {
  if (!value) return "";
  return new Intl.DateTimeFormat(locale ?? dateLocale(), { ...dateParts(), hour: "2-digit", minute: "2-digit" }).format(
    new Date(value),
  );
}

export function formatNumber(value, locale) {
  return new Intl.NumberFormat(locale ?? display().numberFormat).format(value);
}

// 125 -> "2:05"
export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = String(safe % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// Shows only the last characters of a sensitive value (PR-377).
export function maskValue(value, visible = 4) {
  if (!value) return "";
  const text = String(value);
  if (text.length <= visible) return text;
  return `${"•".repeat(Math.min(text.length - visible, 8))}${text.slice(-visible)}`;
}

// "prabhat@acmebank.example" -> "pr•••••@acmebank.example"
export function maskEmail(email) {
  if (!email || !email.includes("@")) return email ?? "";
  const [name, domain] = email.split("@");
  const shown = name.slice(0, 2);
  return `${shown}${"•".repeat(Math.max(name.length - shown.length, 3))}@${domain}`;
}

// 482000 -> "471 KB"
export function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

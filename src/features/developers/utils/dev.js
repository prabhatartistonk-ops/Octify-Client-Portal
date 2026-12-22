import { BLOCKED_HOSTS, EXPIRY_WARNING_DAYS } from "../data/devConfig";

/*
  What each role may do in Developer Tools. PROPOSAL from the screen guide ("Developers and Admins"):
  they manage keys, webhooks and sandbox tools; others with menu access can view.
*/
export function getDevAccess(role) {
  return { canManage: ["Admin", "Developer"].includes(role) };
}

export function keyStatus(key, now = Date.now()) {
  if (key.revokedAt) return "Revoked";
  if (key.expiresAt) {
    const left = new Date(key.expiresAt).getTime() - now;
    if (left <= 0) return "Expired";
    if (left <= EXPIRY_WARNING_DAYS * 24 * 60 * 60 * 1000) return "Expiring soon";
  }
  return "Active";
}

export const maskedKey = (key) => `${key.prefix}••••••••${key.last4}`;

// A fresh secret, shown once. In the real product the server generates it.
export function newSecret(prefix) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint32Array(32);
  crypto.getRandomValues(bytes);
  return prefix + [...bytes].map((value) => chars[value % chars.length]).join("");
}

// IPv4 address or CIDR range, or an IPv6 address (PR-230).
export function ipRangeError(value) {
  const v4 = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\/(?:[0-9]|[12]\d|3[0-2]))?$/;
  const v6 = /^[0-9a-f:]+(?:\/(?:\d|[1-9]\d|1[01]\d|12[0-8]))?$/i;
  if (v4.test(value) || (value.includes(":") && v6.test(value))) {
    if (/^(0\.0\.0\.0\/0|::\/0)$/.test(value)) return `${value} allows every address. Leave the list empty instead.`;
    return null;
  }
  return `${value} isn't an IP address or range.`;
}

export function parseIpRanges(text) {
  return text
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

// Webhook destination checks (PR-240): https only, no internal or private network addresses.
export function webhookUrlError(value) {
  const raw = value.trim();
  if (!raw) return "Enter the address Octify should send events to.";
  let url;
  try {
    url = new URL(raw);
  } catch {
    return "Enter a full address, starting with https://";
  }
  if (url.protocol !== "https:") return "Use an https:// address.";
  if (url.username || url.password) return "Remove the sign-in details from the address.";
  if (BLOCKED_HOSTS.some((pattern) => pattern.test(url.hostname)))
    return "Internal and private network addresses can't receive events.";
  if (!url.hostname.includes(".")) return "Use a public domain name.";
  return null;
}

export const statusTone = (code) =>
  code == null ? "neutral" : code < 300 ? "success" : code < 500 ? "warning" : "danger";

// Share of the last day's deliveries to an endpoint that succeeded, or null when there were none.
export function deliveryRate(deliveries, endpointId) {
  const recent = deliveries.filter(
    (item) =>
      item.endpoint === endpointId &&
      Date.now() - new Date(item.at).getTime() < 24 * 60 * 60 * 1000 &&
      item.status !== "Pending",
  );
  if (!recent.length) return null;
  return Math.round((recent.filter((item) => item.status === "Delivered").length / recent.length) * 100);
}

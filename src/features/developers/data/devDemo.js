import { DEMO_USER, DEMO_WEBHOOK_URL } from "../../../lib/demoData";
import { API_AREAS, WEBHOOK_EVENTS } from "./devConfig";

// Demo data for Developer Tools. Replaced by the API later. Secrets are never stored, only their last characters.
const NOW = Date.now();
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(NOW - ms).toISOString();
const ahead = (ms) => new Date(NOW + ms).toISOString();

function seeded(seed) {
  let value = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const ALL_PERMISSIONS = ["sessions:write", "sessions:read", "workflows:read", "reference:read", "usage:read"];

export const DEMO_KEYS = [
  {
    id: "key_1",
    name: "Backend server",
    environment: "sandbox",
    workspace: "ws_savings",
    prefix: "oct_test_",
    last4: "7Hq2",
    permissions: ALL_PERMISSIONS,
    ipRanges: [],
    createdAt: ago(120 * DAY),
    createdBy: DEMO_USER.id,
    expiresAt: null,
    revokedAt: null,
    lastUsedAt: ago(4 * MIN),
  },
  {
    id: "key_2",
    name: "QA automation",
    environment: "sandbox",
    workspace: "ws_loans",
    prefix: "oct_test_",
    last4: "c91X",
    permissions: ["sessions:write", "sessions:read", "workflows:read"],
    ipRanges: ["198.51.100.0/24"],
    createdAt: ago(83 * DAY),
    createdBy: "usr_arjun",
    expiresAt: ahead(7 * DAY),
    revokedAt: null,
    lastUsedAt: ago(2 * HOUR),
  },
  {
    id: "key_3",
    name: "Reporting job",
    environment: "sandbox",
    workspace: "ws_cards",
    prefix: "oct_test_",
    last4: "r4Lm",
    permissions: ["usage:read", "billing:read"],
    ipRanges: [],
    createdAt: ago(190 * DAY),
    createdBy: "usr_arjun",
    expiresAt: ago(10 * DAY),
    revokedAt: null,
    lastUsedAt: ago(11 * DAY),
  },
  {
    id: "key_4",
    name: "Old mobile test",
    environment: "sandbox",
    workspace: "ws_savings",
    prefix: "oct_test_",
    last4: "Zp0e",
    permissions: ["sessions:write", "sessions:read"],
    ipRanges: [],
    createdAt: ago(240 * DAY),
    createdBy: DEMO_USER.id,
    expiresAt: null,
    revokedAt: ago(30 * DAY),
    revokedBy: DEMO_USER.id,
    lastUsedAt: ago(31 * DAY),
  },
  {
    id: "key_5",
    name: "Production server",
    environment: "production",
    workspace: "ws_savings",
    prefix: "oct_live_",
    last4: "Kd83",
    permissions: ALL_PERMISSIONS,
    ipRanges: ["203.0.113.0/24", "198.51.100.14"],
    createdAt: ago(40 * DAY),
    createdBy: DEMO_USER.id,
    expiresAt: ahead(325 * DAY),
    revokedAt: null,
    lastUsedAt: ago(1 * MIN),
  },
  {
    id: "key_6",
    name: "Loans service",
    environment: "production",
    workspace: "ws_loans",
    prefix: "oct_live_",
    last4: "Wn5t",
    permissions: ["sessions:write", "sessions:read", "workflows:read"],
    ipRanges: ["203.0.113.40"],
    createdAt: ago(25 * DAY),
    createdBy: "usr_arjun",
    expiresAt: ahead(10 * DAY),
    revokedAt: null,
    lastUsedAt: ago(15 * MIN),
  },
];

const SESSION_EVENTS = WEBHOOK_EVENTS.filter((event) => event.group === "Sessions").map((event) => event.id);

export const DEMO_ENDPOINTS = [
  {
    id: "wh_1",
    name: "Core banking",
    url: DEMO_WEBHOOK_URL,
    environment: "sandbox",
    workspace: "ws_savings",
    events: SESSION_EVENTS,
    status: "Active",
    secretLast4: "9fA2",
    secretRotatedAt: ago(60 * DAY),
    createdAt: ago(110 * DAY),
    createdBy: DEMO_USER.id,
  },
  {
    id: "wh_2",
    name: "Risk team alerts",
    url: "https://risk.acmebank.example/webhooks/octify",
    environment: "sandbox",
    workspace: "ws_loans",
    events: ["session.manual_review_required", "session.rejected"],
    status: "Active",
    secretLast4: "Qe71",
    secretRotatedAt: ago(20 * DAY),
    createdAt: ago(70 * DAY),
    createdBy: "usr_arjun",
  },
  {
    id: "wh_3",
    name: "Finance alerts",
    url: "https://ops.acmebank.example/octify/wallet",
    environment: "sandbox",
    workspace: "ws_savings",
    events: ["wallet.low_balance", "storage.connection_failed"],
    status: "Disabled",
    secretLast4: "m0Tz",
    secretRotatedAt: ago(90 * DAY),
    createdAt: ago(90 * DAY),
    createdBy: DEMO_USER.id,
  },
  {
    id: "wh_4",
    name: "Production core banking",
    url: "https://hooks.acmebank.example/octify/live",
    environment: "production",
    workspace: "ws_savings",
    events: SESSION_EVENTS,
    status: "Active",
    secretLast4: "Hh40",
    secretRotatedAt: ago(40 * DAY),
    createdAt: ago(40 * DAY),
    createdBy: DEMO_USER.id,
  },
];

const SESSIONS = ["ses_8f12b4", "ses_8f1a02", "ses_8f16e9", "ses_8f1d77", "ses_8f0f30", "ses_8f1f45", "ses_8f2a10"];

// Webhook deliveries (PR-237). wh_1 is failing now, matching the Dashboard alert.
function buildDeliveries() {
  const random = seeded("deliveries");
  const list = [];
  for (let index = 0; index < 34; index += 1) {
    const endpoint = DEMO_ENDPOINTS[[0, 0, 0, 1, 1, 3, 3, 2][index % 8]];
    const event = endpoint.events[Math.floor(random() * endpoint.events.length)];
    const time = NOW - index * 47 * MIN - Math.floor(random() * 20 * MIN);
    let status = "Delivered";
    let response = 200;
    let attempts = 1;
    let nextRetryAt = null;
    if (endpoint.id === "wh_1" && index < 3) {
      status = "Retrying";
      response = 500;
      attempts = 3 + index;
      nextRetryAt = new Date(NOW + (index + 1) * 15 * MIN).toISOString();
    } else if (endpoint.id === "wh_1" && index < 11) {
      status = "Failed";
      response = 500;
      attempts = 8;
    } else if (endpoint.id === "wh_2" && index === 11) {
      status = "Failed";
      response = 410;
      attempts = 8;
    } else if (endpoint.id === "wh_3") {
      status = "Pending";
      response = null;
      attempts = 0;
    } else if (random() < 0.12) {
      attempts = 2;
    }
    list.push({
      id: `dlv_${(9000 - index).toString(36)}${index}`,
      eventId: `evt_${(48213 - index * 37).toString(36)}${Math.floor(random() * 900 + 100)}`,
      event,
      endpoint: endpoint.id,
      environment: endpoint.environment,
      resource: event.startsWith("session") ? SESSIONS[index % SESSIONS.length] : "cmp_acme",
      at: new Date(time).toISOString(),
      response,
      responseMs: response ? 80 + Math.floor(random() * 420) : null,
      attempts,
      status,
      nextRetryAt,
      test: false,
      replayOf: null,
    });
  }
  return list;
}
export const DEMO_DELIVERIES = buildDeliveries();

const ERRORS = [
  [400, "invalid_request", "A required field is missing: workflow_id."],
  [401, "invalid_api_key", "The API key is missing, revoked or expired."],
  [404, "session_not_found", "No session with this ID in this environment."],
  [409, "idempotency_conflict", "This idempotency key was used with different content."],
  [422, "validation_failed", "customer_reference must be 64 characters or fewer."],
  [429, "rate_limited", "Too many requests. Retry after 12 seconds."],
  [500, "internal_error", "Something went wrong on our side. Retry with the same idempotency key."],
];

// API request logs (PR-228). Never holds passwords, secrets, codes or customer details.
function buildLogs() {
  const random = seeded("logs");
  const keys = DEMO_KEYS.filter((key) => !key.revokedAt && key.id !== "key_3");
  const list = [];
  for (let index = 0; index < 80; index += 1) {
    const area = API_AREAS[[0, 1, 2, 3, 1, 2, 0, 6, 7, 8, 9, 2][index % 12]];
    const key = keys[index % keys.length];
    const failed = random() < 0.17;
    const error = failed ? ERRORS[Math.floor(random() * ERRORS.length)] : null;
    list.push({
      id: `req_${(7_000_000 - index * 913).toString(36)}`,
      at: ago(index * 17 * MIN + Math.floor(random() * 10 * MIN)),
      method: area.method,
      path: area.path.replace("{id}", SESSIONS[index % SESSIONS.length]),
      template: area.path,
      status: error ? error[0] : area.method === "POST" && area.path === "/v1/sessions" ? 201 : 200,
      errorCode: error ? error[1] : null,
      message: error ? error[2] : null,
      durationMs: Math.floor((error?.[0] === 500 ? 900 : 60) + random() * 380),
      key: key.id,
      environment: key.environment,
      idempotencyKey: area.method === "POST" ? `idem_${Math.floor(random() * 1e6).toString(36)}` : null,
    });
  }
  return list;
}
export const DEMO_LOGS = buildLogs();

// Requests per day for the last 14 days, per key (PR-221 key usage, PR-218 API usage).
export function usageSeries(keyId) {
  const random = seeded(`usage-${keyId ?? "all"}`);
  const scale = { key_1: 520, key_2: 160, key_3: 30, key_4: 0, key_5: 1400, key_6: 380 }[keyId] ?? 2100;
  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(NOW - (13 - index) * DAY);
    const requests = Math.round(scale * (0.6 + random() * 0.6) * (date.getDay() % 6 === 0 ? 0.5 : 1));
    return { date: date.toISOString(), requests, errors: Math.round(requests * (0.02 + random() * 0.05)) };
  });
}

export const DEMO_DEV_ACTIVITY = [
  { id: "da_5", at: ago(2 * DAY), by: "usr_arjun", text: "Added 198.51.100.0/24 to QA automation" },
  { id: "da_4", at: ago(20 * DAY), by: "usr_arjun", text: "Rotated the signing secret of Risk team alerts" },
  { id: "da_3", at: ago(25 * DAY), by: "usr_arjun", text: "Created production key Loans service" },
  { id: "da_2", at: ago(30 * DAY), by: DEMO_USER.id, text: "Revoked sandbox key Old mobile test" },
  { id: "da_1", at: ago(40 * DAY), by: DEMO_USER.id, text: "Created production key Production server" },
];

export const DEMO_SIMULATIONS = [
  {
    id: "sim_3",
    scenario: "webhook",
    workflow: "wf_retail",
    session: "ses_sim_31c",
    at: ago(3 * HOUR),
    by: "usr_arjun",
  },
  {
    id: "sim_2",
    scenario: "review",
    workflow: "wf_loans",
    session: "ses_sim_2b7",
    at: ago(26 * HOUR),
    by: "usr_arjun",
  },
  {
    id: "sim_1",
    scenario: "success",
    workflow: "wf_retail",
    session: "ses_sim_1a0",
    at: ago(50 * HOUR),
    by: DEMO_USER.id,
  },
];

export const DEMO_TRANSFERS = [{ id: "tr_1", workflow: "wf_retail", version: 4, at: ago(45 * DAY), by: DEMO_USER.id }];

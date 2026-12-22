import { DEMO_USER } from "../../../lib/demoData";

// Demo data for the fraud and risk screens. Replaced by the API later.
const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(NOW - days * DAY).toISOString();
const daysAhead = (days) => new Date(NOW + days * DAY).toISOString();

export const DEMO_RULES = [
  {
    id: "FR-101",
    name: "Blocklisted details",
    type: "risk",
    params: { indicator: "Blocklist match" },
    action: "reject",
    reason: "A detail in this session is on your blocklist.",
    workflows: "all",
    status: "active",
    version: 2,
    createdAt: daysAgo(140),
    updatedAt: daysAgo(30),
    updatedBy: "usr_neha",
  },
  {
    id: "FR-102",
    name: "Same device, many sessions",
    type: "attempts",
    params: { key: "device", count: 5, hours: 24 },
    action: "review",
    reason: "This device started 5 or more sessions in 24 hours.",
    workflows: "all",
    status: "active",
    version: 1,
    createdAt: daysAgo(90),
    updatedAt: daysAgo(90),
    updatedBy: DEMO_USER.id,
  },
  {
    id: "FR-103",
    name: "Document number used before",
    type: "duplicate",
    params: { record: "document" },
    action: "review",
    reason: "The document number was used in another session in your company.",
    workflows: "all",
    status: "active",
    version: 3,
    createdAt: daysAgo(160),
    updatedAt: daysAgo(12),
    updatedBy: DEMO_USER.id,
  },
  {
    id: "FR-104",
    name: "Name differs between steps",
    type: "mismatch",
    params: { field: "Name" },
    action: "review",
    reason: "The name on the document differs from the name given in another step.",
    workflows: ["wf_loans", "wf_cards"],
    status: "active",
    version: 1,
    createdAt: daysAgo(60),
    updatedAt: daysAgo(60),
    updatedBy: "usr_neha",
  },
  {
    id: "FR-105",
    name: "Virtual camera",
    type: "risk",
    params: { indicator: "Virtual or manipulated camera" },
    action: "reject",
    reason: "The camera feed looked manipulated.",
    workflows: "all",
    status: "active",
    version: 1,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(50),
    updatedBy: DEMO_USER.id,
  },
  {
    id: "FR-106",
    name: "India needs a government check",
    type: "country",
    params: { country: "IN", check: "government" },
    action: "review",
    reason: "Customers from India must pass the government database check.",
    workflows: ["wf_ekyc"],
    status: "active",
    version: 1,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(20),
    updatedBy: "usr_neha",
  },
  {
    id: "FR-107",
    name: "Proof of address unavailable",
    type: "check",
    params: { check: "address", result: "Unavailable" },
    action: "resubmission",
    reason: "We couldn't read the proof of address.",
    workflows: ["wf_loans"],
    status: "paused",
    version: 2,
    createdAt: daysAgo(70),
    updatedAt: daysAgo(4),
    updatedBy: DEMO_USER.id,
  },
  {
    id: "FR-108",
    name: "VPN on a new customer",
    type: "risk",
    params: { indicator: "VPN or proxy" },
    action: "flag",
    reason: "Connected through a VPN or proxy. Not proof of fraud on its own.",
    workflows: "all",
    status: "active",
    version: 1,
    createdAt: daysAgo(100),
    updatedAt: daysAgo(100),
    updatedBy: DEMO_USER.id,
  },
];

export const DEFAULT_FRAUD_SETTINGS = {
  duplicateScope: "company",
  duplicateFace: false,
};

const entry = (id, type, value, reason, days, by, extra = {}) => ({
  id,
  type,
  value,
  reason,
  createdAt: daysAgo(days),
  createdBy: by,
  expiresAt: null,
  expiredAt: null,
  ...extra,
});

export const DEMO_BLOCKLIST = [
  entry("bl_301", "document", "P7781203", "Reported stolen by the customer", 45, "usr_neha"),
  entry("bl_302", "email", "fast.cash.now@mailbox.example", "Used in 6 rejected sessions", 30, DEMO_USER.id),
  entry("bl_303", "device", "dev_9f2c71ab", "Emulator used for repeated attempts", 21, "usr_kavya", {
    expiresAt: daysAhead(9),
  }),
  entry("bl_304", "ip", "203.0.113.24", "Many sessions from one network in an hour", 14, DEMO_USER.id, {
    expiresAt: daysAhead(16),
  }),
  entry("bl_305", "phone", "+234 803 555 0199", "Confirmed by your fraud team after review", 9, "usr_neha"),
  entry("bl_306", "reference", "CUST-10392", "Account closed for misuse", 60, DEMO_USER.id),
  entry("bl_307", "ip", "198.51.100.7", "Temporary block during an attack", 40, DEMO_USER.id, {
    expiresAt: daysAgo(10),
  }),
  entry("bl_308", "email", "test.user@tempmail.example", "Disposable address used for sign-ups", 35, "usr_kavya", {
    expiredAt: daysAgo(3),
  }),
];

export const DEMO_ALLOWLIST = [
  entry("al_201", "reference", "CUST-STAFF-0001", "Internal test account used by QA", 80, DEMO_USER.id),
  entry("al_202", "ip", "192.0.2.10", "Branch office network shared by many staff", 60, "usr_neha"),
  entry("al_203", "device", "dev_branch_kiosk_04", "Shared branch tablet", 25, "usr_neha", {
    expiresAt: daysAhead(40),
  }),
  entry("al_204", "email", "audit@acmebank.example", "External audit test", 90, DEMO_USER.id, {
    expiredAt: daysAgo(20),
  }),
];

// Risk level boundaries with their history, so past decisions stay traceable (PR-188).
export const DEMO_RISK_VERSIONS = [
  {
    version: 3,
    lowMax: 39,
    mediumMax: 69,
    note: "Medium band widened after the pilot",
    at: daysAgo(18),
    by: "usr_neha",
  },
  {
    version: 2,
    lowMax: 34,
    mediumMax: 64,
    note: "Lowered after the first month of live traffic",
    at: daysAgo(75),
    by: DEMO_USER.id,
  },
  { version: 1, lowMax: 30, mediumMax: 60, note: "Starting values", at: daysAgo(160), by: DEMO_USER.id },
];

export const DEMO_ACTIVITY = [
  { id: "act_9", at: daysAgo(3), by: "usr_kavya", area: "blocklist", text: "Expired test.user@tempmail.example" },
  { id: "act_8", at: daysAgo(4), by: DEMO_USER.id, area: "rules", text: "Paused FR-107 Proof of address unavailable" },
  { id: "act_7", at: daysAgo(9), by: "usr_neha", area: "blocklist", text: "Added phone +234 803 555 0199" },
  {
    id: "act_6",
    at: daysAgo(12),
    by: DEMO_USER.id,
    area: "rules",
    text: "Changed FR-103 Document number used before to v3",
  },
  { id: "act_5", at: daysAgo(14), by: DEMO_USER.id, area: "blocklist", text: "Added IP 203.0.113.24" },
  {
    id: "act_4",
    at: daysAgo(18),
    by: "usr_neha",
    area: "risk",
    text: "Changed risk levels to v3 (Low to 39, Medium to 69)",
  },
  {
    id: "act_3",
    at: daysAgo(20),
    by: "usr_neha",
    area: "rules",
    text: "Created FR-106 India needs a government check",
  },
  { id: "act_2", at: daysAgo(25), by: "usr_neha", area: "allowlist", text: "Added device dev_branch_kiosk_04" },
  {
    id: "act_1",
    at: daysAgo(40),
    by: DEMO_USER.id,
    area: "settings",
    text: "Duplicate checks set to every workspace in the company",
  },
];

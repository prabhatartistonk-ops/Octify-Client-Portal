/*
  Developer Tools (screen guide 10, PR-218 to PR-264). Values marked PROPOSAL aren't fixed by the PRD and need
  team confirmation before the API is built.
*/

// What a key may do (PR-219, PR-221). PROPOSAL: the exact permission names come from the API design.
export const KEY_PERMISSIONS = [
  { id: "sessions:write", label: "Create, cancel and resubmit sessions" },
  { id: "sessions:read", label: "Read sessions, statuses and results" },
  { id: "workflows:read", label: "Read workflows" },
  { id: "reference:read", label: "Read supported countries and documents" },
  { id: "usage:read", label: "Read usage" },
  { id: "billing:read", label: "Read billing information" },
  { id: "integrations:write", label: "Manage integrations" },
];

export const KEY_EXPIRY = [
  { value: "never", label: "No expiry" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "180", label: "180 days" },
  { value: "365", label: "1 year" },
  { value: "custom", label: "Pick a date" },
];

export const KEY_STATUSES = {
  Active: "success",
  "Expiring soon": "warning",
  Expired: "neutral",
  Revoked: "danger",
};

// Keys expiring within this many days show as "Expiring soon" and on the Dashboard (PR-045).
export const EXPIRY_WARNING_DAYS = 14;

// Webhook events (PR-232). More can come through versioned documentation.
export const WEBHOOK_EVENTS = [
  { id: "session.created", label: "Session created", group: "Sessions" },
  { id: "session.started", label: "Session started", group: "Sessions" },
  { id: "session.submitted", label: "Session submitted", group: "Sessions" },
  { id: "session.processing", label: "Session processing", group: "Sessions" },
  { id: "session.approved", label: "Session approved", group: "Sessions" },
  { id: "session.rejected", label: "Session rejected", group: "Sessions" },
  { id: "session.manual_review_required", label: "Manual review required", group: "Sessions" },
  { id: "session.resubmission_required", label: "Resubmission required", group: "Sessions" },
  { id: "session.expired", label: "Session expired", group: "Sessions" },
  { id: "session.cancelled", label: "Session cancelled", group: "Sessions" },
  { id: "wallet.low_balance", label: "Low wallet balance", group: "Account" },
  { id: "storage.connection_failed", label: "Storage connection failure", group: "Account" },
];

export const DELIVERY_STATUSES = {
  Delivered: "success",
  Retrying: "warning",
  Failed: "danger",
  Pending: "neutral",
};

// PROPOSAL: retry policy (PR-236). A delivery counts as delivered on any 2xx within 10 seconds (PR-235).
export const RETRY_POLICY = {
  attempts: 8,
  schedule: "1 min, 5 min, 15 min, 1 h, 3 h, 6 h, 12 h",
  timeout: 10,
};

// Addresses a webhook can't point to (PR-240).
export const BLOCKED_HOSTS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^0\./,
  /^\[?::1\]?$/,
];

// What the REST API covers (PR-223).
export const API_AREAS = [
  { method: "POST", path: "/v1/sessions", label: "Create a session" },
  { method: "GET", path: "/v1/sessions/{id}", label: "Get a session" },
  { method: "GET", path: "/v1/sessions/{id}/status", label: "Get a session's status" },
  { method: "GET", path: "/v1/sessions/{id}/results", label: "Get results" },
  { method: "POST", path: "/v1/sessions/{id}/cancel", label: "Cancel a session" },
  { method: "POST", path: "/v1/sessions/{id}/resubmission", label: "Ask for resubmission" },
  { method: "GET", path: "/v1/countries", label: "Supported countries" },
  { method: "GET", path: "/v1/documents", label: "Supported documents" },
  { method: "GET", path: "/v1/workflows", label: "Workflow information" },
  { method: "GET", path: "/v1/usage", label: "Usage" },
  { method: "GET", path: "/v1/billing", label: "Billing information" },
  { method: "GET", path: "/v1/integrations", label: "Manage integrations" },
];

// PROPOSAL: limits per operation and environment (PR-227). Real limits also depend on plan, workspace and key.
export const RATE_LIMITS = [
  { operation: "Create a session", sandbox: 30, production: 120, unit: "per minute" },
  { operation: "Read sessions and results", sandbox: 120, production: 600, unit: "per minute" },
  { operation: "Countries, documents, workflows", sandbox: 60, production: 300, unit: "per minute" },
  { operation: "Usage and billing", sandbox: 30, production: 60, unit: "per minute" },
];

export const API_VERSIONS = [
  { version: "v1", status: "Current", released: "2026-10-01", note: "First public version." },
  {
    version: "v1.1",
    status: "Planned",
    released: null,
    note: "Adds Video KYC booking details to session results. Migration guide published before release.",
  },
];

export const SDKS = {
  web: {
    title: "Web SDK",
    install: "npm install @octify/web-sdk",
    versions: [{ name: "Web SDK", version: "1.4.2", released: "2026-11-28" }],
    features: [
      "Document capture",
      "Camera access",
      "Face capture and liveness",
      "Questionnaires",
      "Email and phone verification",
      "Progress and completion",
    ],
    events: ["initialised", "started", "step_completed", "submitted", "completed", "cancelled", "error"],
  },
  mobile: {
    title: "Mobile SDKs",
    versions: [
      { name: "Android", version: "2.1.0", released: "2026-11-20", min: "Android 8.0" },
      { name: "iOS", version: "2.1.0", released: "2026-11-20", min: "iOS 15" },
      { name: "React Native", version: "1.3.1", released: "2026-11-02", min: "RN 0.74" },
      { name: "Flutter", version: "1.2.0", released: "2026-10-30", min: "Flutter 3.22" },
    ],
  },
  backend: {
    title: "Backend SDKs",
    versions: [
      { name: "Node.js", version: "1.6.0", install: "npm install @octify/node", min: "Node 20" },
      { name: "Python", version: "1.5.2", install: "pip install octify", min: "Python 3.10" },
      { name: "Java", version: "1.2.0", install: "com.octify:octify-java:1.2.0", min: "Java 17" },
      { name: "PHP", version: "1.1.3", install: "composer require octify/octify-php", min: "PHP 8.2" },
    ],
  },
};

// Sandbox scenarios (PR-261).
export const SCENARIOS = {
  success: { label: "Successful verification", status: "approved", event: "session.approved" },
  document: { label: "Document failure", status: "rejected", event: "session.rejected" },
  liveness: { label: "Liveness failure", status: "rejected", event: "session.rejected" },
  face: { label: "Face matching failure", status: "rejected", event: "session.rejected" },
  review: { label: "Manual review", status: "review", event: "session.manual_review_required" },
  resubmission: { label: "Resubmission", status: "resubmission", event: "session.resubmission_required" },
  expired: { label: "Expired session", status: "expired", event: "session.expired" },
  cancelled: { label: "Cancelled session", status: "cancelled", event: "session.cancelled" },
  provider: { label: "Provider failure", status: "processing", event: "session.processing" },
  webhook: { label: "Webhook failure", status: "approved", event: "session.approved" },
  storage: { label: "Storage failure", status: "processing", event: "storage.connection_failed" },
  funds: { label: "Insufficient funds and the -$25 limit", status: "pending", event: "wallet.low_balance" },
};

// PROPOSAL: monthly sandbox limits (PR-263).
export const SANDBOX_LIMITS = [
  { label: "Test sessions", used: 132, limit: 500 },
  { label: "API requests", used: 8420, limit: 50000 },
  { label: "Webhook test events", used: 61, limit: 1000 },
];

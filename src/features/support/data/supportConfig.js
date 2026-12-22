// Support (screen guide 14.5 and 14.6, PR-337 to PR-344).

export const TICKET_CATEGORIES = {
  account: "Account management",
  verification: "Verification issues",
  api: "API integration",
  sdk: "SDK integration",
  webhook: "Webhook issues",
  storage: "Storage issues",
  billing: "Billing",
  security: "Security",
  general: "General enquiry",
};

// Ticket statuses (PR-339).
export const TICKET_STATUSES = {
  Open: "info",
  Assigned: "info",
  "In Progress": "brand",
  "Waiting for Customer": "warning",
  Resolved: "success",
  Closed: "neutral",
  Reopened: "warning",
};

/*
  The priority a client asks for. Octify support managers set the final priority and escalation (PR-341).
  PROPOSAL: first-reply targets.
*/
export const PRIORITIES = {
  Low: "Within 2 business days",
  Normal: "Within 1 business day",
  High: "Within 4 hours",
  Urgent: "Within 1 hour, any time",
};

export const ATTACHMENT_TYPES = ["image/png", "image/jpeg", "application/pdf", "text/plain", "application/json"];
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
export const ATTACHMENT_MAX_FILES = 5;

// A resolved ticket can be reopened for this many days, then it closes. PROPOSAL.
export const REOPEN_DAYS = 14;

export const HELP_CATEGORIES = {
  setup: "Account setup",
  workflows: "Verification workflows",
  integrations: "Integrations",
  billing: "Billing",
  storage: "Storage",
  errors: "Common errors",
  security: "Security",
};

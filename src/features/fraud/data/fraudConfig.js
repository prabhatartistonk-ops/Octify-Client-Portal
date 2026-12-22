/*
  Fraud, risk and list settings (screen guide 9.1 to 9.4, PR-174 to PR-188).
  Values marked PROPOSAL aren't fixed by the PRD and need team confirmation.
*/

// Signals the platform collects from verification services (PR-174). Shown read only.
export const FRAUD_SIGNALS = [
  { label: "Document anomalies", text: "Layout, font, tampering, screen or printed copy" },
  { label: "Liveness anomalies", text: "Photos, screens, masks, deepfakes, injected media" },
  { label: "Face matching differences", text: "Low or uncertain similarity to the document photo" },
  { label: "Device and network", text: "VPN, proxy, Tor, emulator, rooted device, virtual camera" },
  { label: "Duplicate identities", text: "The same document, face or contact used before" },
  { label: "Repeated attempts", text: "Many tries from one document, device, phone, email or network" },
  { label: "Information mismatches", text: "Details that differ between steps" },
  { label: "Suspicious patterns", text: "Unusual activity judged in context" },
];

// Compared across steps (PR-178).
export const CONSISTENCY_FIELDS = ["Name", "Date of birth", "Document number", "Address", "Country"];

// What repeated activity is counted against (PR-177).
export const CONTEXT_KEYS = {
  document: "Same document number",
  reference: "Same customer reference",
  device: "Same device",
  phone: "Same phone number",
  email: "Same email address",
  network: "Same network (IP)",
};

export const RISK_INDICATORS = [
  "VPN or proxy",
  "Tor network",
  "Hosting or data-centre IP",
  "Emulator",
  "Rooted or jailbroken device",
  "Virtual or manipulated camera",
  "Injected media",
  "Screen or printed copy of the document",
  "Possible document tampering",
  "Blocklist match",
];

export const CHECKS = {
  document: "Identity document",
  liveness: "Liveness detection",
  face: "Face matching",
  government: "Government database",
  email: "Email verification",
  phone: "Phone verification",
  address: "Proof of address",
  age: "Age estimation",
};

export const CHECK_RESULTS = ["Failed", "Warning", "Manual Review Required", "Unavailable", "Error"];

export const DUPLICATE_RECORDS = {
  document: "Document number",
  email: "Email address",
  phone: "Phone number",
  device: "Device",
  face: "Face",
};

// Rule types the client can configure (PR-181).
export const RULE_TYPES = {
  risk: { label: "Risk indicator", text: "A device, network or capture signal is present" },
  check: { label: "Check result", text: "A check ends with a given result" },
  attempts: { label: "Repeated attempts", text: "Too many sessions share one detail" },
  duplicate: { label: "Duplicate record", text: "A detail was already used in another session" },
  mismatch: { label: "Information mismatch", text: "Details differ between steps" },
  country: { label: "Country requirement", text: "Customers from a country must pass a check" },
};

// Rules can add friction, never remove it: there is no "approve" action (custom rules can't bypass controls).
export const RULE_ACTIONS = {
  flag: { label: "Add a risk flag", tone: "info" },
  review: { label: "Send to manual review", tone: "warning" },
  resubmission: { label: "Ask the customer to resubmit", tone: "brand" },
  reject: { label: "Reject", tone: "danger" },
};

// PROPOSAL: limits for repeated-attempt rules.
export const ATTEMPT_LIMITS = { count: { min: 2, max: 50 }, hours: { min: 1, max: 720 } };

// Blocklist and allowlist entry types (PR-179, PR-180).
export const LIST_TYPES = {
  document: { label: "Document number", placeholder: "e.g. P1234567" },
  phone: { label: "Phone number", placeholder: "+91 98765 43210" },
  email: { label: "Email address", placeholder: "name@example.com" },
  device: { label: "Device ID", placeholder: "dev_…" },
  ip: { label: "IP address", placeholder: "203.0.113.24" },
  reference: { label: "Customer reference", placeholder: "CUST-…" },
};

// Where risk information comes from (PR-183).
export const RISK_SOURCES = [
  "Document verification",
  "Liveness detection",
  "Face matching",
  "Device analysis",
  "Network analysis",
  "Duplicate detection",
  "Information consistency",
  "Your fraud rules",
];

// Risk levels (PR-184). Scores run 0 to 100. PROPOSAL: the allowed ranges for each boundary.
export const RISK_BANDS = {
  lowMax: { label: "Low risk up to", min: 10, max: 60 },
  mediumMax: { label: "Medium risk up to", min: 30, max: 95 },
};
export const MIN_BAND_WIDTH = 10;

// Order the decision engine applies rules in (PR-191). The PRD asks for this order to be validated.
export const DECISION_ORDER = [
  "Mandatory legal and platform security requirements",
  "Required steps completed",
  "Mandatory manual review conditions",
  "Your rejection rules",
  "Your approval rules",
  "Default handling for uncertain results",
];

// Automatic approval needs all of these (PR-192).
export const APPROVAL_NEEDS = [
  "Every required step is completed",
  "Platform requirements are met",
  "Thresholds are met",
  "No mandatory review condition is open",
  "Your approval rules are met",
];

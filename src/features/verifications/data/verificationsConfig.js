// Fixed lists for the Verifications module (screen guide section 5).

// Session statuses (PR-068). Keys match the dashboard's status keys where they overlap.
export const SESSION_STATUSES = {
  pending: { label: "Pending", tone: "neutral", text: "Created, not started" },
  inProgress: { label: "In Progress", tone: "brand", text: "Customer started" },
  processing: { label: "Processing", tone: "info", text: "Submitted, checks running" },
  approved: { label: "Approved", tone: "success", text: "Verified" },
  rejected: { label: "Rejected", tone: "danger", text: "Not verified" },
  review: { label: "Manual Review Required", tone: "warning", text: "Waiting for a reviewer" },
  resubmission: { label: "Resubmission Required", tone: "warning", text: "Customer must send again" },
  expired: { label: "Expired", tone: "neutral", text: "Validity ended" },
  cancelled: { label: "Cancelled", tone: "neutral", text: "Cancelled by your team" },
  abandoned: { label: "Abandoned", tone: "neutral", text: "Customer left without finishing" },
};

export const STATUS_FILTER_OPTIONS = Object.entries(SESSION_STATUSES).map(([value, status]) => ({
  value,
  label: status.label,
}));

// Allowed status changes (PR-069). Anything else is refused.
export const TRANSITIONS = {
  pending: ["inProgress", "expired", "cancelled", "abandoned"],
  inProgress: ["processing", "expired", "cancelled", "abandoned"],
  processing: ["approved", "rejected", "review", "resubmission"],
  review: ["approved", "rejected", "resubmission"],
  resubmission: ["inProgress", "expired", "cancelled", "abandoned"],
  approved: [],
  rejected: [],
  expired: [],
  cancelled: [],
  abandoned: [],
};

export const FINAL_STATUSES = ["approved", "rejected", "expired", "cancelled", "abandoned"];
export const CANCELLABLE_STATUSES = ["pending", "inProgress", "resubmission"];

// Per-check statuses (PR-189).
export const CHECK_STATUSES = {
  "Not Started": "neutral",
  "In Progress": "brand",
  Passed: "success",
  Failed: "danger",
  Warning: "warning",
  "Manual Review Required": "warning",
  Skipped: "neutral",
  Unavailable: "neutral",
  Error: "danger",
};

export const RISK_LEVELS = {
  Low: { label: "Low Risk", tone: "success" },
  Medium: { label: "Medium Risk", tone: "warning" },
  High: { label: "High Risk", tone: "danger" },
  Unknown: { label: "Unknown", tone: "neutral" },
};

export const RISK_OPTIONS = Object.entries(RISK_LEVELS).map(([value, risk]) => ({ value, label: risk.label }));

// Identity documents by country (PR-082 to PR-087).
export const DOCUMENT_TYPES = {
  aadhaar: { label: "Aadhaar", country: "IN", sides: 2 },
  pan: { label: "PAN card", country: "IN", sides: 1 },
  passport: { label: "Passport", country: null, sides: 1 },
  nin: { label: "NIN slip", country: "NG", sides: 1 },
  ghana_card: { label: "Ghana Card", country: "GH", sides: 2 },
  nida: { label: "NIDA ID", country: "TZ", sides: 2 },
  us_dl: { label: "Driver's licence", country: "US", sides: 2 },
  jm_voter: { label: "Voter ID", country: "JM", sides: 2 },
  driving_licence: { label: "Driving licence", country: null, sides: 2 },
};

export const DOCUMENT_OPTIONS = Object.entries(DOCUMENT_TYPES).map(([value, doc]) => ({ value, label: doc.label }));

export const SERVICES = {
  document: { label: "Identity document", price: 45 },
  liveness: { label: "Liveness", price: 35 },
  face: { label: "Face matching", price: 25 },
  email: { label: "Email verification", price: 3 },
  phone: { label: "Phone verification", price: 6 },
  device: { label: "Device and IP", price: 2 },
  address: { label: "Proof of address", price: 30 },
  questionnaire: { label: "Questionnaire", price: 0 },
  age: { label: "Age estimation", price: 10 },
  video: { label: "Video KYC", price: 180 },
  government: { label: "Government database", price: 20 },
};

// Session validity, within the permitted limits (PR-064). Hours.
export const VALIDITY_OPTIONS = [
  { value: "1", label: "1 hour" },
  { value: "24", label: "24 hours" },
  { value: "72", label: "3 days" },
  { value: "168", label: "7 days (maximum)" },
];

export const DATE_RANGE_OPTIONS = [
  { value: "all", label: "Any time", triggerLabel: "Any time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

export const EXPORT_FIELDS = [
  { id: "summary", label: "Session summary", text: "IDs, workflow, status, risk and dates", sensitive: false },
  { id: "results", label: "Check results", text: "Status and reasons for each check", sensitive: false },
  { id: "customer", label: "Customer details", text: "Name, email and phone", sensitive: true },
  { id: "ocr", label: "Extracted document data", text: "OCR fields and corrections", sensitive: true },
  { id: "images", label: "Document images", text: "Captured document photos", sensitive: true },
  { id: "biometrics", label: "Biometric data", text: "Selfie, liveness video and face data", sensitive: true },
];

export const EXPORT_DELIVERY = [
  { value: "link", label: "Secure download link", text: "Password-protected link that expires after 24 hours" },
  { value: "storage", label: "Your storage", text: "Written to the storage connected in Storage settings" },
];

/*
  How a check that couldn't finish is reported (PR-420). A provider timeout is never shown as passed (PR-427).
  next: what happens to the session.
*/
export const CHECK_ERRORS = {
  temporary: {
    label: "Temporary failure",
    next: "Tried again automatically. If it keeps failing, the session goes to manual review.",
  },
  permanent: {
    label: "Permanent failure",
    next: "This check can't pass for this session. The decision rules handle it.",
  },
  unsupported: { label: "Unsupported document", next: "The customer is asked to use an accepted document." },
  insufficient: { label: "Not enough information", next: "The customer is asked for the missing details." },
  invalid: { label: "Invalid input", next: "The customer is asked to correct what they entered." },
  provider: {
    label: "Provider failure",
    next: "The outside service didn't answer in time. It counts as not passed, and the session goes to manual review.",
  },
};

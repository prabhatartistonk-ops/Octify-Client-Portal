/*
  Fixed lists for Manual Review and KYB (screen guide section 6).
  The PRD asks for review status, review priority and predefined reason categories but doesn't name the
  values, so the values below are a PROPOSAL to confirm with the team.
*/

export const REVIEW_STATUSES = {
  unassigned: { label: "Unassigned", tone: "neutral" },
  assigned: { label: "Assigned", tone: "brand" },
  escalated: { label: "Escalated", tone: "warning" },
  completed: { label: "Completed", tone: "success" },
};

export const PRIORITIES = {
  High: { label: "High", tone: "danger", order: 0 },
  Medium: { label: "Medium", tone: "warning", order: 1 },
  Low: { label: "Low", tone: "neutral", order: 2 },
};

export const PRIORITY_OPTIONS = Object.keys(PRIORITIES).map((value) => ({ value, label: value }));

// Predefined reason categories for each decision (PR-208).
export const REASON_CATEGORIES = {
  approved: [
    "Checks confirmed by the reviewer",
    "Face matches on visual comparison",
    "Document confirmed as genuine",
    "Other evidence resolves the flag",
  ],
  rejected: [
    "Face doesn't match the document",
    "Document altered or not genuine",
    "Document expired or invalid",
    "Suspected fraud",
    "Other",
  ],
  resubmission: ["Image unclear or incomplete", "Wrong document submitted", "Information doesn't match", "Other"],
  escalated: ["Needs more authority", "Needs specialist expertise", "Possible fraud", "Other"],
  correction: ["Misread by OCR", "Missing characters", "Formatting", "Other"],
};

export const toOptions = (list) => list.map((value) => ({ value, label: value }));

// Steps a customer can be asked to send again (PR-213 to PR-215), and steps that must repeat with them.
export const RESUBMIT_STEPS = ["document", "liveness", "face", "address", "questionnaire"];
export const DEPENDENT_STEPS = { document: ["face"], liveness: ["face"] };

export const RESUBMIT_EXPIRY = [
  { value: "24", label: "24 hours" },
  { value: "72", label: "3 days" },
  { value: "168", label: "7 days" },
];

// Retry limit set in the workflow (PR-054). Demo value.
export const WORKFLOW_ATTEMPTS = 3;

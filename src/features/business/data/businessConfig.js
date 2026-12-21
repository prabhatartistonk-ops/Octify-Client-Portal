/*
  Fixed lists for Business verifications (KYB), PR-451 and PR-452.
  Check results come from the PRD. Case statuses and reason categories are a PROPOSAL to confirm with the team.
*/

export const KYB_CHECKS = {
  Passed: "success",
  Failed: "danger",
  "More Information Needed": "warning",
};

export const KYB_STATUSES = {
  waiting: { label: "Waiting for the business", tone: "neutral" },
  open: { label: "Open", tone: "brand" },
  information: { label: "Information requested", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export const FINAL_KYB_STATUSES = ["approved", "rejected", "cancelled"];

export const KYB_REASONS = {
  approved: ["All checks passed", "Discrepancies resolved with evidence"],
  rejected: ["Registration not found", "Ownership can't be confirmed", "Documents not genuine", "Other"],
};

export const RELATIONSHIPS = {
  owns: "Owns",
  controls: "Controls",
  signs: "Can sign for",
};

// Price per business verification in cents, reserved from the wallet when a case starts (PR-306). Demo value.
export const KYB_PRICE = 200;

// What a business verification export can hold (PR-202). Evidence and people are sensitive (PR-452).
export const KYB_EXPORT_FIELDS = [
  {
    id: "summary",
    label: "Case summary",
    text: "Business, registration, workflow, status and dates",
    sensitive: false,
  },
  { id: "results", label: "Check results", text: "Result for each area and the decision", sensitive: false },
  { id: "ownership", label: "Owners and representatives", text: "People, companies and their roles", sensitive: true },
  {
    id: "documents",
    label: "Business documents",
    text: "Uploaded registration and ownership evidence",
    sensitive: true,
  },
];

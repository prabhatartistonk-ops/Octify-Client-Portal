// Company data export and account closure (PRD 8 statuses, 41 retention and deletion, 52 privacy).

export const EXPORT_PARTS = [
  {
    id: "records",
    label: "Verification records and results",
    text: "Every session, its checks, decisions and review history.",
  },
  {
    id: "media",
    label: "Documents, selfies and liveness captures",
    text: "Identity images and biometric data. Needs a second Admin to approve.",
    sensitive: true,
  },
  { id: "kyb", label: "Business verification (KYB) cases", text: "Registration, documents, ownership and decisions." },
  { id: "setup", label: "Workflows and settings", text: "Workflow versions, fraud rules, branding and webhooks." },
  { id: "team", label: "Team, roles and audit log", text: "Members, roles, approvals and every audited action." },
  { id: "billing", label: "Billing", text: "Wallet transactions, billing events and invoices." },
];

export const EXPORT_FORMATS = [
  { value: "json", label: "JSON" },
  { value: "csv", label: "CSV" },
];

export const CLOSURE_REASONS = [
  "We no longer need identity verification",
  "Moving to another provider",
  "Merging with another company",
  "Cost",
  "Other",
];

// Team, roles and approvals (screen guide 13.4 to 13.6).

// Permissions are defined per action (PR-036, PR-037).
export const PERMISSIONS = [
  { key: "viewRecords", label: "View verification records", group: "Verifications" },
  { key: "viewDocuments", label: "View identity documents", group: "Verifications", sensitive: true },
  { key: "viewBiometrics", label: "View biometric information", group: "Verifications", sensitive: true },
  { key: "approve", label: "Approve", group: "Verifications" },
  { key: "reject", label: "Reject", group: "Verifications" },
  { key: "resubmission", label: "Request resubmission", group: "Verifications" },
  { key: "export", label: "Export", group: "Verifications", sensitive: true },
  { key: "createWorkflows", label: "Create workflows", group: "Workflows" },
  { key: "publishWorkflows", label: "Publish workflows", group: "Workflows" },
  { key: "manageKeys", label: "Manage API keys", group: "Developers", sensitive: true },
  { key: "manageWebhooks", label: "Manage webhooks", group: "Developers" },
  { key: "manageStorage", label: "Manage storage", group: "Company", sensitive: true },
  { key: "manageTeam", label: "Manage team members", group: "Company", sensitive: true },
  { key: "manageBilling", label: "Manage billing", group: "Company" },
  { key: "viewAudit", label: "View audit logs", group: "Company" },
];

export const PERMISSION_GROUPS = ["Verifications", "Workflows", "Developers", "Company"];
const ALL = PERMISSIONS.map((item) => item.key);

/*
  Default client roles (PR-036). PROPOSAL: which actions each default role holds is our reading of the role
  descriptions and the access already used in other modules; the team confirms it.
*/
export const DEFAULT_ROLES = {
  Admin: {
    description:
      "Company settings, workspaces, team members, workflows, integrations, billing and other company activities.",
    permissions: ALL,
  },
  Manager: {
    description: "Verification operations, workflows, reports and reviewers.",
    permissions: [
      "viewRecords",
      "viewDocuments",
      "viewBiometrics",
      "approve",
      "reject",
      "resubmission",
      "export",
      "createWorkflows",
      "publishWorkflows",
      "manageStorage",
      "viewAudit",
    ],
  },
  Developer: {
    description: "Developer integrations, API keys, webhooks and sandbox activities.",
    permissions: ["viewRecords", "createWorkflows", "manageKeys", "manageWebhooks"],
  },
  Reviewer: {
    description: "Assigned verification records and permitted review activities.",
    permissions: ["viewRecords", "viewDocuments", "viewBiometrics", "approve", "reject", "resubmission"],
  },
  Finance: {
    description: "Wallet, payments, invoices and financial reporting.",
    permissions: ["manageBilling"],
  },
  "Read Only": {
    description: "View permitted information without changes.",
    permissions: ["viewRecords"],
  },
};

// Each custom role starts from a default role, which decides the menu items its members see. PROPOSAL.
export const BASE_ROLES = Object.keys(DEFAULT_ROLES).filter((role) => role !== "Admin");

export const MEMBER_STATUSES = {
  Active: "success",
  Disabled: "neutral",
  Removed: "danger",
};

export const INVITE_EXPIRY = [
  { value: "1", label: "24 hours" },
  { value: "3", label: "3 days" },
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
];

export const INVITE_STATUSES = {
  Pending: "warning",
  Accepted: "success",
  Expired: "neutral",
  Cancelled: "neutral",
};

/*
  Actions that wait for a second person (PR-040), and the permission the checker needs.
  The maker can never approve their own request.
*/
export const APPROVAL_TYPES = {
  permission: { label: "Permission change", needs: "manageTeam" },
  workflow: { label: "Workflow publishing", needs: "publishWorkflows" },
  storage: { label: "Storage change", needs: "manageStorage" },
  financial: { label: "Financial change", needs: "manageBilling" },
  export: { label: "Sensitive data export", needs: "export" },
  companyExport: { label: "Company data export", needs: "export", adminOnly: true },
  closure: { label: "Account closure", needs: "manageTeam", adminOnly: true },
};

export const APPROVAL_STATUSES = { Waiting: "warning", Approved: "success", Rejected: "danger" };

// A role change that gives someone more access goes to a second Admin. PROPOSAL: Admin is treated as sensitive.
export const SENSITIVE_ROLES = ["Admin"];

export const ACTIVITY_AREAS = {
  team: "Team",
  roles: "Roles",
  approvals: "Approvals",
  workspaces: "Workspaces",
  branding: "Branding",
};

/*
  Custom roles and maker-checker belong to the Enterprise release (PR-038, PR-040). PROPOSAL: they are switched on
  for the demo company so the screens can be reviewed.
*/
export const ENTERPRISE_FEATURES = true;

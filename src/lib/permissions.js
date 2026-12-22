// Default client roles (PR-036).
export const ROLES = ["Admin", "Manager", "Developer", "Reviewer", "Finance", "Read Only"];

/*
  Which menu modules each role can open.
  PROPOSAL ONLY: built from PR-036 and the TSAD role boundaries, not yet
  confirmed by the team. In the final product the server decides permissions;
  this map only hides menu items in the UI preview.
*/
const ALL = [
  "dashboard",
  "verifications",
  "review",
  "workflows",
  "fraud",
  "developers",
  "storage",
  "reports",
  "billing",
  "team",
  "workspaces",
  "branding",
  "security",
  "notifications",
  "support",
  "settings",
];

const COMMON = ["dashboard", "notifications", "support", "settings"];

const ROLE_ACCESS = {
  Admin: ALL,
  Manager: [
    ...COMMON,
    "verifications",
    "review",
    "workflows",
    "fraud",
    "developers",
    "storage",
    "reports",
    "billing",
    "team",
    "workspaces",
    "branding",
    "security",
  ],
  Developer: [...COMMON, "verifications", "workflows", "fraud", "developers", "storage", "reports", "workspaces"],
  Reviewer: [...COMMON, "verifications", "review", "fraud", "reports"],
  Finance: [...COMMON, "reports", "billing"],
  "Read Only": [...COMMON, "verifications", "review", "workflows", "fraud", "reports", "workspaces", "branding"],
};

export function canAccess(role, moduleKey) {
  return (ROLE_ACCESS[role] ?? []).includes(moduleKey);
}

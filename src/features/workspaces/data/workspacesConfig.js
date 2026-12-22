// Workspaces (screen guide 13.2).

export const WORKSPACE_STATUSES = { Active: "success", Inactive: "warning", Archived: "neutral" };

/*
  Limits from the subscription plan (PR-034). PROPOSAL: Growth plan values until the plan catalogue is confirmed.
  verifications and spend are per workspace per month; null means no limit of its own.
*/
export const PLAN_LIMITS = {
  plan: "Growth",
  activeWorkspaces: 5,
  membersPerWorkspace: 25,
  apiKeysPerWorkspace: 10,
  webhooksPerWorkspace: 5,
  verificationsPerWorkspace: 2000,
};

// What stays when a workspace is archived (PR-032).
export const ARCHIVE_RULES = [
  "Verification records, decisions, audit logs and billing history are kept for audit and legal purposes.",
  "New sessions can't start. Its API keys and webhooks stop working.",
  "Workflows become read-only and the workspace disappears from the workspace switcher.",
  "An archived workspace can't be made active again. Create a new workspace instead.",
];

export const DEACTIVATE_RULES = [
  "New sessions can't start and API calls from its keys are refused.",
  "Sessions already in progress can finish.",
  "Records, workflows and settings stay as they are. Turn it back on at any time.",
];

export const NAME_MAX = 40;
export const DESCRIPTION_MAX = 160;

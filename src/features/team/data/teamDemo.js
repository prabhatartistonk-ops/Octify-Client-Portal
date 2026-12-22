import { DEMO_DOMAIN, DEMO_TEAM } from "../../../lib/demoData";

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(Date.now() - ms).toISOString();
const ahead = (ms) => new Date(Date.now() + ms).toISOString();

const ALL_WS = ["ws_savings", "ws_loans", "ws_cards"];

// Everyone in Acme Bank's team. The first five are the shared demo team used by every module.
const EXTRA = {
  usr_prabhat: {
    workspaces: ALL_WS,
    sessions: 2,
    lastActiveAt: ago(2 * MIN),
    joinedAt: ago(220 * DAY),
    twoFactor: true,
  },
  usr_neha: { workspaces: ALL_WS, sessions: 1, lastActiveAt: ago(40 * MIN), joinedAt: ago(200 * DAY), twoFactor: true },
  usr_arjun: {
    workspaces: ["ws_savings", "ws_loans"],
    sessions: 3,
    lastActiveAt: ago(3 * HOUR),
    joinedAt: ago(180 * DAY),
    twoFactor: true,
  },
  usr_kavya: {
    workspaces: ["ws_savings"],
    sessions: 1,
    lastActiveAt: ago(25 * MIN),
    joinedAt: ago(95 * DAY),
    twoFactor: true,
  },
  usr_rahul: {
    workspaces: ALL_WS,
    sessions: 0,
    lastActiveAt: ago(2 * DAY),
    joinedAt: ago(150 * DAY),
    twoFactor: false,
  },
};

export const DEMO_MEMBERS = [
  ...DEMO_TEAM.map((member) => ({ ...member, status: "Active", customRole: null, ...EXTRA[member.id] })),
  {
    id: "usr_meera",
    name: "Meera Nair",
    email: `meera@${DEMO_DOMAIN}`,
    role: "Reviewer",
    customRole: "role_senior",
    status: "Active",
    workspaces: ["ws_loans", "ws_cards"],
    sessions: 1,
    lastActiveAt: ago(5 * HOUR),
    joinedAt: ago(60 * DAY),
    twoFactor: true,
  },
  {
    id: "usr_vikram",
    name: "Vikram Singh",
    email: `vikram@${DEMO_DOMAIN}`,
    role: "Read Only",
    customRole: "role_auditor",
    status: "Active",
    workspaces: ALL_WS,
    sessions: 0,
    lastActiveAt: ago(6 * DAY),
    joinedAt: ago(40 * DAY),
    twoFactor: true,
  },
  {
    id: "usr_sana",
    name: "Sana Khan",
    email: `sana@${DEMO_DOMAIN}`,
    role: "Reviewer",
    customRole: null,
    status: "Disabled",
    workspaces: ["ws_cards"],
    sessions: 0,
    lastActiveAt: ago(31 * DAY),
    joinedAt: ago(130 * DAY),
    twoFactor: false,
    disabledAt: ago(30 * DAY),
    disabledBy: "usr_prabhat",
  },
];

export const DEMO_INVITES = [
  {
    id: "inv_31",
    email: `aditi@${DEMO_DOMAIN}`,
    role: "Reviewer",
    customRole: null,
    workspaces: ["ws_savings"],
    status: "Pending",
    sentAt: ago(1 * DAY),
    expiresAt: ahead(6 * DAY),
    invitedBy: "usr_prabhat",
  },
  {
    id: "inv_30",
    email: `rohan@${DEMO_DOMAIN}`,
    role: "Developer",
    customRole: null,
    workspaces: ["ws_cards"],
    status: "Pending",
    sentAt: ago(2 * DAY + 20 * HOUR),
    expiresAt: ahead(4 * HOUR),
    invitedBy: "usr_neha",
  },
  {
    id: "inv_28",
    email: `pooja@${DEMO_DOMAIN}`,
    role: "Finance",
    customRole: null,
    workspaces: ["ws_savings", "ws_loans", "ws_cards"],
    status: "Expired",
    sentAt: ago(12 * DAY),
    expiresAt: ago(5 * DAY),
    invitedBy: "usr_prabhat",
  },
  {
    id: "inv_25",
    email: `meera@${DEMO_DOMAIN}`,
    role: "Reviewer",
    customRole: "role_senior",
    workspaces: ["ws_loans", "ws_cards"],
    status: "Accepted",
    sentAt: ago(62 * DAY),
    expiresAt: ago(55 * DAY),
    acceptedAt: ago(60 * DAY),
    invitedBy: "usr_neha",
  },
  {
    id: "inv_22",
    email: "temp.contractor@gmail.com",
    role: "Read Only",
    customRole: null,
    workspaces: ["ws_savings"],
    status: "Cancelled",
    sentAt: ago(70 * DAY),
    expiresAt: ago(63 * DAY),
    cancelledAt: ago(69 * DAY),
    invitedBy: "usr_prabhat",
  },
];

// Custom roles (PR-038, Enterprise).
export const DEMO_ROLES = [
  {
    id: "role_senior",
    name: "Senior reviewer",
    base: "Reviewer",
    description: "Reviewers who can also export the records they work on.",
    permissions: ["viewRecords", "viewDocuments", "viewBiometrics", "approve", "reject", "resubmission", "export"],
    createdBy: "usr_prabhat",
    createdAt: ago(70 * DAY),
  },
  {
    id: "role_auditor",
    name: "Compliance auditor",
    base: "Read Only",
    description: "Internal audit: reads records and audit logs, changes nothing.",
    permissions: ["viewRecords", "viewDocuments", "viewAudit"],
    createdBy: "usr_prabhat",
    createdAt: ago(45 * DAY),
  },
];

/*
  Maker-checker queue (PR-040). Storage changes come from the Storage module's own queue and are shown
  alongside these.
*/
export const DEMO_APPROVALS = [
  {
    id: "apr_51",
    type: "permission",
    summary: "Make Arjun Mehta an Admin",
    detail: "Arjun needs to manage team members for the new cards integration.",
    payload: { memberId: "usr_arjun", role: "Admin", customRole: null },
    requestedBy: "usr_neha",
    requestedAt: ago(3 * HOUR),
    status: "Waiting",
  },
  {
    id: "apr_50",
    type: "export",
    summary: "Export 214 rejected sessions with document images",
    detail: "Savings Accounts, 1 to 20 December. For the quarterly fraud review with the risk team.",
    payload: { rows: 214 },
    requestedBy: "usr_meera",
    requestedAt: ago(7 * HOUR),
    status: "Waiting",
  },
  {
    id: "apr_49",
    type: "financial",
    summary: "Raise the company's monthly spending limit to $6,000.00",
    detail: "Card applications are expected to double during the January campaign.",
    payload: { monthly: 600000 },
    requestedBy: "usr_rahul",
    requestedAt: ago(1 * DAY),
    status: "Waiting",
  },
  {
    id: "apr_48",
    type: "workflow",
    summary: "Publish Card applicant KYC, version 2",
    detail: "Adds an address step for customers outside India.",
    payload: { workflowId: "wf_cards" },
    requestedBy: "usr_arjun",
    requestedAt: ago(26 * HOUR),
    status: "Waiting",
  },
  {
    id: "apr_47",
    type: "permission",
    summary: "Give Kavya Iyer the Senior reviewer role",
    detail: "Kavya leads the night review shift from January.",
    payload: { memberId: "usr_kavya", role: "Reviewer", customRole: "role_senior" },
    requestedBy: "usr_prabhat",
    requestedAt: ago(2 * HOUR),
    status: "Waiting",
  },
  {
    id: "apr_44",
    type: "export",
    summary: "Export November approvals for the regulator",
    detail: "Requested by the compliance team for the annual inspection.",
    payload: { rows: 1820 },
    requestedBy: "usr_vikram",
    requestedAt: ago(9 * DAY),
    status: "Approved",
    decidedBy: "usr_neha",
    decidedAt: ago(9 * DAY - 2 * HOUR),
  },
  {
    id: "apr_41",
    type: "permission",
    summary: "Give Rahul Verma permission to manage API keys",
    detail: "",
    payload: null,
    requestedBy: "usr_rahul",
    requestedAt: ago(16 * DAY),
    status: "Rejected",
    decidedBy: "usr_prabhat",
    decidedAt: ago(16 * DAY - HOUR),
    reason: "Finance doesn't need API keys. Arjun can create the key you need.",
  },
];

const entry = (id, ms, area, actor, text) => ({ id, at: ago(ms), area, actor, text });

export const DEMO_TEAM_ACTIVITY = [
  entry("ta_40", 2 * HOUR, "approvals", "usr_prabhat", "Asked for approval: give Kavya Iyer the Senior reviewer role"),
  entry("ta_39", 3 * HOUR, "approvals", "usr_neha", "Asked for approval: make Arjun Mehta an Admin"),
  entry("ta_38", 1 * DAY, "team", "usr_prabhat", `Invited aditi@${DEMO_DOMAIN} as Reviewer`),
  entry("ta_37", 2 * DAY + 20 * HOUR, "team", "usr_neha", `Invited rohan@${DEMO_DOMAIN} as Developer`),
  entry("ta_36", 4 * DAY, "branding", "usr_neha", "Published branding version 3"),
  entry("ta_35", 5 * DAY, "team", "usr_prabhat", "Ended all active sessions for Rahul Verma"),
  entry("ta_34", 9 * DAY, "approvals", "usr_neha", "Approved: export November approvals for the regulator"),
  entry("ta_33", 12 * DAY, "workspaces", "usr_prabhat", "Deactivated workspace Branch Kiosks"),
  entry("ta_32", 16 * DAY, "approvals", "usr_prabhat", "Rejected: give Rahul Verma permission to manage API keys"),
  entry("ta_31", 30 * DAY, "team", "usr_prabhat", "Disabled Sana Khan"),
  entry("ta_30", 45 * DAY, "roles", "usr_prabhat", "Created the custom role Compliance auditor"),
  entry("ta_29", 60 * DAY, "team", "usr_meera", "Accepted the invitation and activated the account"),
  entry("ta_28", 70 * DAY, "roles", "usr_prabhat", "Created the custom role Senior reviewer"),
  entry("ta_27", 120 * DAY, "workspaces", "usr_prabhat", "Archived workspace Diwali 2025 campaign"),
];

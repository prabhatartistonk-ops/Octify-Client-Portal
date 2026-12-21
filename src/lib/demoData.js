/*
  One demo company for the whole UI phase. No API is connected yet.
  Every module reads from here (directly or through its own data/ file),
  so the same user, company, workspaces, workflows, sessions and wallet show up everywhere.
  Module-only details (chart numbers, form options) stay in that module's data/ folder.
*/

export const DEMO_DOMAIN = "acmebank.example";

export const DEMO_USER = {
  id: "usr_prabhat",
  name: "Prabhat Kumar",
  email: `prabhat@${DEMO_DOMAIN}`,
  phoneCountry: "IN",
  phone: "98765 43210",
  title: "Head of Digital Onboarding",
  role: "Admin",
  language: "en",
  timeZone: "Asia/Kolkata",
};

export const DEMO_COMPANY = {
  id: "cmp_acme",
  name: "Acme Bank",
  legalName: "Acme Bank Limited",
  registrationCountry: "IN",
  registrationNumber: "U65100MH2019PLC123456",
  website: `https://${DEMO_DOMAIN}`,
  industry: "bank",
  description: "Retail bank offering savings accounts, personal loans and credit cards across India.",
  address: {
    line1: "4th Floor, Tower B, Sector 62",
    line2: "",
    city: "Noida",
    region: "Uttar Pradesh",
    postalCode: "201309",
    country: "IN",
  },
};

// Team members (PR-035, PR-036). The signed-in user is the first one.
export const DEMO_TEAM = [
  { id: DEMO_USER.id, name: DEMO_USER.name, email: DEMO_USER.email, role: "Admin" },
  { id: "usr_neha", name: "Neha Sharma", email: `neha@${DEMO_DOMAIN}`, role: "Manager" },
  { id: "usr_arjun", name: "Arjun Mehta", email: `arjun@${DEMO_DOMAIN}`, role: "Developer" },
  { id: "usr_kavya", name: "Kavya Iyer", email: `kavya@${DEMO_DOMAIN}`, role: "Reviewer" },
  { id: "usr_rahul", name: "Rahul Verma", email: `rahul@${DEMO_DOMAIN}`, role: "Finance" },
];

export const DEMO_WORKSPACES = [
  { id: "ws_savings", name: "Savings Accounts" },
  { id: "ws_loans", name: "Loan Applications" },
  { id: "ws_cards", name: "Credit Cards" },
];

// Workflows (PR-046 to PR-060). steps use the verification service keys. Only Published ones can start sessions.
export const DEMO_WORKFLOWS = [
  {
    id: "wf_retail",
    name: "Retail onboarding",
    workspaceId: "ws_savings",
    status: "Published",
    version: 4,
    steps: ["document", "liveness", "face", "phone", "device"],
  },
  {
    id: "wf_loans",
    name: "Loan applicant KYC",
    workspaceId: "ws_loans",
    status: "Published",
    version: 2,
    steps: ["document", "liveness", "face", "email", "phone", "device", "address", "questionnaire"],
  },
  {
    id: "wf_video",
    name: "Video KYC fallback",
    workspaceId: "ws_loans",
    status: "Published",
    version: 1,
    steps: ["document", "liveness", "face", "video"],
  },
  {
    id: "wf_cards",
    name: "Card applicant KYC",
    workspaceId: "ws_cards",
    status: "Published",
    version: 1,
    steps: ["document", "liveness", "face", "email", "device", "age"],
  },
  {
    id: "wf_pilot",
    name: "Branch pilot (paused)",
    workspaceId: "ws_savings",
    status: "Inactive",
    version: 3,
    steps: ["document", "liveness", "face"],
  },
  {
    id: "wf_legacy",
    name: "Legacy KYC 2025",
    workspaceId: "ws_savings",
    status: "Archived",
    version: 7,
    steps: ["document", "liveness", "face", "phone"],
  },
];

export const DEMO_WALLET = {
  currency: "USD",
  // Smallest currency unit (cents).
  available: 124550,
  reserved: 1200,
  // Low balance alert level set in Wallet & Billing (PR-045).
  lowBalanceAlert: 150000,
};

export const DEMO_WEBHOOK_URL = `https://hooks.${DEMO_DOMAIN}/octify`;

// Latest verification sessions, newest first (PR-061, PR-068). status uses the dashboard status keys.
export const DEMO_VERIFICATIONS = [
  {
    id: "ses_8f21c0",
    customerName: "Chinedu Okafor",
    documentType: "nin",
    ref: "CUST-10482",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "NG",
    status: "review",
    risk: "Medium",
    assignedTo: DEMO_USER.id,
    minutesAgo: 3,
  },
  {
    id: "ses_8f1f45",
    customerName: "Ananya Rao",
    documentType: "aadhaar",
    ref: "CUST-10483",
    workspace: "ws_cards",
    workflow: "wf_cards",
    country: "IN",
    status: "inProgress",
    risk: "Unknown",
    minutesAgo: 6,
  },
  {
    id: "ses_8f1d77",
    customerName: "Rohit Gupta",
    documentType: "pan",
    ref: "CUST-10481",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "IN",
    status: "approved",
    risk: "Low",
    minutesAgo: 9,
  },
  {
    id: "ses_8f1a02",
    customerName: "Ama Mensah",
    documentType: "ghana_card",
    ref: "CUST-10480",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "GH",
    status: "inProgress",
    risk: "Unknown",
    minutesAgo: 14,
  },
  {
    id: "ses_8f16e9",
    customerName: "Vikram Singh",
    documentType: "passport",
    ref: "CUST-10479",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "IN",
    status: "rejected",
    risk: "High",
    minutesAgo: 22,
  },
  {
    id: "ses_8f12b4",
    customerName: "Emily Carter",
    documentType: "us_dl",
    ref: "CUST-10478",
    workspace: "ws_loans",
    workflow: "wf_video",
    country: "US",
    status: "pending",
    risk: "Unknown",
    minutesAgo: 31,
  },
  {
    id: "ses_8f0f30",
    customerName: "Shanice Brown",
    documentType: "jm_voter",
    ref: "CUST-10477",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "JM",
    status: "review",
    risk: "Medium",
    assignedTo: "usr_kavya",
    minutesAgo: 47,
  },
  {
    id: "ses_8f0d11",
    customerName: "Kwame Boateng",
    documentType: "ghana_card",
    ref: "CUST-10475",
    workspace: "ws_cards",
    workflow: "wf_cards",
    country: "GH",
    status: "approved",
    risk: "Low",
    minutesAgo: 52,
  },
  {
    id: "ses_8f0b8c",
    customerName: "Neema Mushi",
    documentType: "nida",
    ref: "CUST-10476",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "TZ",
    status: "approved",
    risk: "Low",
    minutesAgo: 58,
  },
];

// Notification centre items (PR-331, PR-332). They point at the sessions above.
export const DEMO_NOTIFICATIONS = [
  {
    id: "nt_1",
    category: "Review assignment",
    title: `${DEMO_VERIFICATIONS[0].id} was assigned to you`,
    minutesAgo: 3,
    unread: true,
  },
  {
    id: "nt_2",
    category: "Verification update",
    title: `${DEMO_VERIFICATIONS.find((session) => session.id === "ses_8f1d77").ref} was approved`,
    minutesAgo: 9,
    unread: true,
  },
  { id: "nt_3", category: "Integration", title: "Webhook delivery failed for 3 events", minutesAgo: 41, unread: true },
  { id: "nt_4", category: "Billing", title: "Invoice INV-2026-0112 is ready", minutesAgo: 190, unread: false },
  {
    id: "nt_5",
    category: "Announcement",
    title: "Ghana Card document checks are now live",
    minutesAgo: 1440,
    unread: false,
  },
];

export const DEMO_UNREAD_NOTIFICATIONS = DEMO_NOTIFICATIONS.filter((item) => item.unread).length;

export const workspaceName = (id) => DEMO_WORKSPACES.find((workspace) => workspace.id === id)?.name;
export const workflowName = (id) => DEMO_WORKFLOWS.find((workflow) => workflow.id === id)?.name;
export const memberName = (id) => DEMO_TEAM.find((member) => member.id === id)?.name;

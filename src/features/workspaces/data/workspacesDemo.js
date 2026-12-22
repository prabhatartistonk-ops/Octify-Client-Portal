const DAY = 24 * 60 * 60 * 1000;
const ago = (ms) => new Date(Date.now() - ms).toISOString();

/*
  Acme Bank's workspaces (PR-030). The first three are the shared demo workspaces used by every module.
  usage is this month so far; limits are the workspace's own, kept within the plan.
*/
export const DEMO_ORG_WORKSPACES = [
  {
    id: "ws_savings",
    name: "Savings Accounts",
    description: "Online savings account opening for retail customers in India.",
    status: "Active",
    createdAt: ago(220 * DAY),
    createdBy: "usr_prabhat",
    limits: { verifications: 2000, spend: 200000 },
    usage: { verifications: 1184, spend: 142310 },
    storage: "company",
    environment: "Sandbox Active",
  },
  {
    id: "ws_loans",
    name: "Loan Applications",
    description: "Personal loan applicants, with video KYC for higher amounts.",
    status: "Active",
    createdAt: ago(190 * DAY),
    createdBy: "usr_prabhat",
    limits: { verifications: 1500, spend: 150000 },
    usage: { verifications: 1306, spend: 131540 },
    storage: "company",
    environment: "Sandbox Active",
  },
  {
    id: "ws_cards",
    name: "Credit Cards",
    description: "Credit card applicants from the website and partner apps.",
    status: "Active",
    createdAt: ago(150 * DAY),
    createdBy: "usr_neha",
    limits: { verifications: null, spend: null },
    usage: { verifications: 642, spend: 51880 },
    storage: "octify",
    environment: "Sandbox Active",
  },
  {
    id: "ws_kiosk",
    name: "Branch Kiosks",
    description: "Self-service kiosks in 12 branches. Paused while the kiosk app is updated.",
    status: "Inactive",
    createdAt: ago(100 * DAY),
    createdBy: "usr_prabhat",
    limits: { verifications: 500, spend: 40000 },
    usage: { verifications: 0, spend: 0 },
    storage: "octify",
    environment: "Sandbox Active",
    deactivatedAt: ago(12 * DAY),
  },
  {
    id: "ws_diwali",
    name: "Diwali 2025 campaign",
    description: "Festive season instant account offer.",
    status: "Archived",
    createdAt: ago(330 * DAY),
    createdBy: "usr_neha",
    limits: { verifications: 3000, spend: 250000 },
    usage: { verifications: 0, spend: 0 },
    storage: "company",
    environment: "Sandbox Active",
    archivedAt: ago(120 * DAY),
    archivedBy: "usr_prabhat",
    records: 4210,
  },
];

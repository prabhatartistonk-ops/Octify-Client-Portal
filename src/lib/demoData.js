/*
  UI-only demo data for the app shell. No API is connected yet.
  Module-specific mock data goes in that module's own data/ folder,
  e.g. features/verifications/data/verifications.js.
*/

export const DEMO_USER = {
  id: "usr_demo_01",
  name: "Prabhat Kumar",
  email: "prabhat@acmebank.example",
  role: "Admin",
};

export const DEMO_COMPANY = {
  id: "cmp_demo_01",
  name: "Acme Bank",
  // One of the PR-022 onboarding statuses. Production unlocks only at "Production Active".
  onboardingStatus: "Sandbox Active",
};

export const DEMO_WORKSPACES = [
  { id: "ws_savings", name: "Savings Accounts" },
  { id: "ws_loans", name: "Loan Applications" },
  { id: "ws_cards", name: "Credit Cards" },
];

export const DEMO_WALLET = {
  currency: "USD",
  // Smallest currency unit (cents).
  available: 124550,
  reserved: 1200,
  // Low balance alert level set in Wallet & Billing (PR-045).
  lowBalanceAlert: 150000,
};

export const DEMO_UNREAD_NOTIFICATIONS = 3;

import {
  Bell,
  ChartColumn,
  ClipboardCheck,
  CodeXml,
  Database,
  FileCheck2,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Palette,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";

// Client Portal menu, in the order of PRD 61.2. `key` links to lib/permissions.js.
// `group` only adds section headings in the sidebar; the order stays as in the PRD.
// `children` open under their parent: Verifications splits into people (KYC) and businesses (KYB), and
// Fraud & Risk lists its pages (screen guide 9.1 to 9.4; not a separate item in PRD 61.2, added for clarity).
// Reports Finance users don't open (screen guide 12.7).
const OPERATIONAL = ["Admin", "Manager", "Developer", "Reviewer", "Read Only"];

export const NAV_ITEMS = [
  { key: "dashboard", to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, group: "Overview" },
  {
    key: "verifications",
    to: "/verifications",
    label: "Verifications",
    icon: FileCheck2,
    group: "Verify",
    children: [
      { to: "/verifications/users", label: "User verifications" },
      { to: "/verifications/business", label: "Business verifications" },
    ],
  },
  { key: "review", to: "/review", label: "Manual Review & KYB", icon: ClipboardCheck, group: "Verify" },
  { key: "workflows", to: "/workflows", label: "Workflows & Video KYC", icon: Workflow, group: "Verify" },
  {
    key: "fraud",
    to: "/fraud",
    label: "Fraud & Risk",
    icon: ShieldAlert,
    group: "Verify",
    children: [
      { to: "/fraud/rules", label: "Fraud rules" },
      { to: "/fraud/blocklist", label: "Blocklist" },
      { to: "/fraud/allowlist", label: "Allowlist" },
      { to: "/fraud/risk", label: "Risk levels" },
      { to: "/fraud/activity", label: "Activity" },
    ],
  },
  {
    key: "developers",
    to: "/developers",
    label: "Developer Tools",
    icon: CodeXml,
    group: "Build",
    children: [
      { to: "/developers/overview", label: "Overview" },
      { to: "/developers/keys", label: "API keys" },
      { to: "/developers/webhooks", label: "Webhooks" },
      { to: "/developers/logs", label: "Request logs" },
      { to: "/developers/sdks", label: "API & SDKs" },
      { to: "/developers/sandbox", label: "Sandbox" },
    ],
  },
  {
    key: "storage",
    to: "/storage",
    label: "Storage",
    icon: Database,
    group: "Build",
    children: [
      { to: "/storage/overview", label: "Overview" },
      { to: "/storage/connection", label: "Connection" },
      { to: "/storage/health", label: "Health" },
      { to: "/storage/migration", label: "Migration" },
      { to: "/storage/logs", label: "Access logs", roles: ["Admin", "Manager"] },
      { to: "/storage/retention", label: "Retention" },
      { to: "/storage/requests", label: "Data requests", roles: ["Admin", "Manager"] },
    ],
  },
  {
    key: "reports",
    to: "/reports",
    label: "Reports",
    icon: ChartColumn,
    group: "Money & insights",
    children: [
      { to: "/reports/verification", label: "Verification", roles: OPERATIONAL },
      { to: "/reports/journey", label: "Customer journey", roles: OPERATIONAL },
      { to: "/reports/countries", label: "Countries and documents", roles: OPERATIONAL },
      { to: "/reports/fraud", label: "Fraud and risk", roles: OPERATIONAL },
      { to: "/reports/financial", label: "Financial", roles: ["Admin", "Finance"] },
    ],
  },
  {
    key: "billing",
    to: "/billing",
    label: "Wallet & Billing",
    icon: Wallet,
    group: "Money & insights",
    children: [
      { to: "/billing/wallet", label: "Wallet" },
      { to: "/billing/payments", label: "Payments" },
      { to: "/billing/transactions", label: "Transactions" },
      { to: "/billing/events", label: "Billing events" },
      { to: "/billing/invoices", label: "Invoices" },
      { to: "/billing/pricing", label: "Plan and pricing" },
    ],
  },
  {
    key: "team",
    to: "/team",
    label: "Team Management",
    icon: Users,
    group: "Organisation",
    children: [
      { to: "/team/members", label: "Members" },
      { to: "/team/invitations", label: "Invitations" },
      { to: "/team/roles", label: "Roles & permissions" },
      { to: "/team/approvals", label: "Approvals", count: "approvals" },
      { to: "/team/activity", label: "Activity" },
    ],
  },
  {
    key: "workspaces",
    to: "/workspaces",
    label: "Workspaces",
    icon: Layers,
    group: "Organisation",
    children: [
      { to: "/workspaces/overview", label: "Overview", roles: ["Admin"] },
      { to: "/workspaces/list", label: "Workspaces" },
      { to: "/workspaces/report", label: "Combined report", roles: ["Admin"] },
    ],
  },
  { key: "branding", to: "/branding", label: "Branding", icon: Palette, group: "Organisation" },
  {
    key: "security",
    to: "/security",
    label: "Security & Compliance",
    icon: ShieldCheck,
    group: "Organisation",
    children: [
      { to: "/security/overview", label: "Overview" },
      { to: "/security/privacy", label: "Privacy & compliance" },
      { to: "/security/audit", label: "Audit log" },
      { to: "/security/account", label: "Account & data", roles: ["Admin"] },
    ],
  },
  { key: "notifications", to: "/notifications", label: "Notifications", icon: Bell, group: "Account" },
  {
    key: "support",
    to: "/support",
    label: "Support",
    icon: LifeBuoy,
    group: "Account",
    children: [
      { to: "/support/tickets", label: "Tickets", count: "tickets" },
      { to: "/support/help", label: "Help articles" },
    ],
  },
  { key: "settings", to: "/settings", label: "Settings", icon: Settings, group: "Account" },
];

// Browser tab titles for pages that are not in the menu.
export const EXTRA_TITLES = [
  ["/onboarding", "Onboarding"],
  ["/login", "Sign in"],
  ["/register", "Create account"],
  ["/verify-email", "Verify email"],
  ["/verify-phone", "Verify phone"],
  ["/two-factor", "Two-factor authentication"],
  ["/forgot-password", "Forgot password"],
  ["/reset-password", "Reset password"],
  ["/invite", "Accept invitation"],
];

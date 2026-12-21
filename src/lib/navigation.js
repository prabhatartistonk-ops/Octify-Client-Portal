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
  ShieldCheck,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";

// Client Portal menu, in the order of PRD 61.2. `key` links to lib/permissions.js.
// `group` only adds section headings in the sidebar; the order stays as in the PRD.
// `children` open under their parent: Verifications splits into people (KYC) and businesses (KYB).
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
  { key: "developers", to: "/developers", label: "Developer Tools", icon: CodeXml, group: "Build" },
  { key: "storage", to: "/storage", label: "Storage", icon: Database, group: "Build" },
  { key: "reports", to: "/reports", label: "Reports", icon: ChartColumn, group: "Money & insights" },
  { key: "billing", to: "/billing", label: "Wallet & Billing", icon: Wallet, group: "Money & insights" },
  { key: "team", to: "/team", label: "Team Management", icon: Users, group: "Organisation" },
  { key: "workspaces", to: "/workspaces", label: "Workspaces", icon: Layers, group: "Organisation" },
  { key: "branding", to: "/branding", label: "Branding", icon: Palette, group: "Organisation" },
  { key: "security", to: "/security", label: "Security & Compliance", icon: ShieldCheck, group: "Organisation" },
  { key: "notifications", to: "/notifications", label: "Notifications", icon: Bell, group: "Account" },
  { key: "support", to: "/support", label: "Support", icon: LifeBuoy, group: "Account" },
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
  ["/sso", "Sign in with SSO"],
  ["/forgot-password", "Forgot password"],
  ["/reset-password", "Reset password"],
  ["/invite", "Accept invitation"],
];

// Text for the in-portal guide: what Octify does, how a verification runs, and what each menu item is for.

export const GUIDE_INTRO =
  "Octify checks that your customers are who they say they are. You choose the steps and the rules, Octify runs the checks, and you get a clear result for every person and every company.";

export const GUIDE_KINDS = [
  {
    title: "User verification (KYC)",
    text: "For people. Your customer shows an ID document, takes a selfie and passes a liveness check.",
  },
  {
    title: "Business verification (KYB)",
    text: "For companies. Octify checks the registration and documents. The directors and owners go through KYC too.",
  },
];

export const GUIDE_STEPS = [
  {
    title: "Set up",
    text: "Build a workflow: the steps your customer takes and the rules that decide the result.",
    to: "/workflows",
  },
  {
    title: "Send",
    text: "Share a verification link or QR code, or start sessions from your own app with an API key.",
    to: "/verifications/users",
  },
  {
    title: "Verify",
    text: "Your customer completes the steps on a page that carries your logo and colours.",
    to: "/branding",
  },
  {
    title: "Decide",
    text: "Clear cases are approved or rejected automatically. Unclear ones wait for your team in Manual Review.",
    to: "/review",
  },
  {
    title: "Use the result",
    text: "The result reaches your system by webhook. The cost comes out of your wallet, and every check counts in your reports.",
    to: "/developers/webhooks",
  },
];

export const GUIDE_MODES =
  "Sandbox is for testing: nothing there is a real customer. Production opens once your company's onboarding is approved. Keys and webhooks are separate for each.";

// One line per menu item, keyed like NAV_ITEMS.
export const GUIDE_MODULES = {
  dashboard: "Today's numbers, alerts and quick actions.",
  verifications: "Every KYC and KYB record, with its checks and report.",
  review: "Cases that need a person to approve, reject or ask again.",
  workflows: "The steps, thresholds and decision rules. Video KYC bookings too.",
  fraud: "Rules, blocklist, allowlist and risk levels that run on every check.",
  developers: "API keys, webhooks, request logs, SDKs and sandbox tests.",
  storage: "Keep verification data in your own storage, and for how long.",
  reports: "Pass rates, drop-off, countries, fraud and spend.",
  billing: "Wallet balance, top-ups, charges, invoices and pricing.",
  team: "Members, invitations, roles and approvals that need a second person.",
  workspaces: "Separate business units, each with its own data and usage.",
  branding: "Logo, colours and your own domain on the verification page.",
  security: "Sign-in rules, privacy records and the audit log.",
  notifications: "Alerts about verifications, billing, security and your team.",
  support: "Tickets to the Octify team and help articles.",
  settings: "Your profile, language, password and two-factor sign-in.",
};

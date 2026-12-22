// Security and compliance (screen guide 14.1 to 14.3).

/*
  Controls the client can rely on (PR-373 to PR-381, PR-384). They are always on and can't be changed here;
  the screen only explains them. PROPOSAL: the exact wording and technical values come from the security team.
*/
export const CONTROL_GROUPS = [
  {
    title: "Data protection",
    items: [
      {
        key: "transit",
        title: "Encryption in transit",
        text: "Every connection to Octify, the portal, the API and customer screens uses TLS 1.2 or later.",
        prd: "PR-373",
      },
      {
        key: "rest",
        title: "Encryption at rest",
        text: "Documents, images and records are encrypted when stored, including backups.",
        prd: "PR-374",
      },
      {
        key: "keys",
        title: "Managed encryption keys",
        text: "Keys are held in a managed key service, rotated regularly and never stored with the data.",
        prd: "PR-375",
      },
      {
        key: "cmk",
        title: "Customer-managed keys",
        text: "When you use your own storage, files are encrypted with keys in your own cloud account.",
        prd: "PR-375",
        optional: true,
      },
    ],
  },
  {
    title: "Isolation and access",
    items: [
      {
        key: "tenant",
        title: "Company isolation",
        text: "Your data is kept apart from every other company on the server side. It never relies on what the portal hides.",
        prd: "PR-376",
      },
      {
        key: "masking",
        title: "Masking of sensitive values",
        text: "Document numbers, phone numbers, emails, payment references and key identifiers are partly hidden where the full value isn't needed.",
        prd: "PR-377",
      },
      {
        key: "links",
        title: "Temporary document links",
        text: "Document images open through links that stop working after 5 minutes and only for the person who asked.",
        prd: "PR-378",
      },
      {
        key: "secrets",
        title: "Secrets kept out of code and logs",
        text: "API secrets, passwords and tokens are never written to source code, logs or audit records.",
        prd: "PR-379",
      },
    ],
  },
  {
    title: "Platform protection",
    items: [
      {
        key: "abuse",
        title: "Abuse protection",
        text: "Rate limits, bot checks and blocking of repeated failed sign-ins protect your account and API.",
        prd: "PR-380",
      },
      {
        key: "files",
        title: "Secure file processing",
        text: "Uploaded files are checked for type, size and malware before anything reads them.",
        prd: "PR-381",
      },
      {
        key: "alerts",
        title: "Security alerts",
        text: "Unusual sign-ins, key use from new places and blocked attacks are reported to you below and in Notifications.",
        prd: "PR-384",
      },
    ],
  },
];

// What Octify runs behind the screens (PR-382, PR-383, PR-385). Results reach clients as alerts, not settings.
export const BEHIND_THE_SCENES = [
  "Vulnerability management: dependency monitoring, security scanning, patching and regular penetration tests.",
  "Octify staff can't open your customers' information. Exceptional access needs recorded approval and is audited.",
  "Security incidents are investigated with logs and monitoring. You're told about anything that affects you.",
];

// Masking examples (PR-377), using the shared formatters.
export const MASKING_EXAMPLES = [
  { label: "Document number", value: "XXXX XXXX 4821" },
  { label: "Phone number", value: "+91 •••••• 3210" },
  { label: "Email address", value: "p•••••@acmebank.example" },
  { label: "Payment reference", value: "•••• •••• •••• 4242" },
  { label: "API key", value: "oct_live_•••••••• 7Kq2" },
];

export const IDLE_TIMEOUTS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
  { value: "240", label: "4 hours" },
];

export const SESSION_LENGTHS = [
  { value: "8", label: "8 hours" },
  { value: "12", label: "12 hours" },
  { value: "24", label: "24 hours" },
  { value: "168", label: "7 days" },
];

export const SSO_STATUSES = {
  none: { label: "Not set up", tone: "neutral" },
  testing: { label: "Set up, not tested", tone: "warning" },
  active: { label: "Active", tone: "success" },
};

export const ALERT_SEVERITY = { High: "danger", Medium: "warning", Low: "neutral" };

// Audit record types (PR-397).
export const AUDIT_TYPES = {
  login: "Sign-in",
  account: "Account change",
  permission: "Permission change",
  workflow: "Workflow change",
  decision: "Verification decision",
  document: "Document access",
  export: "Data export",
  deletion: "Deletion request",
  storage: "Storage change",
  apiKey: "API key change",
  webhook: "Webhook change",
  financial: "Financial adjustment",
  admin: "Administrative action",
};

export const AUDIT_RESULTS = { Success: "success", Failed: "danger", Denied: "warning" };

// PROPOSAL: audit records kept 7 years, pending the approved retention schedule (PR-402).
export const AUDIT_RETENTION = "7 years";

// The audit log can be opened by Admins and Managers (View audit logs, PR-400).
export const AUDIT_ROLES = ["Admin", "Manager"];

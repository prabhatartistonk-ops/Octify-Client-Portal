import {
  Archive,
  BadgeCheck,
  Ban,
  CircleX,
  ClipboardList,
  FileSearch,
  FlaskConical,
  Hourglass,
  MailCheck,
  Rocket,
} from "lucide-react";

/*
  Onboarding statuses (PR-022). `editable`: the company can change its application.
  `step` places the status on the progress timeline; side outcomes reuse the step they replace.
*/
export const STATUSES = {
  "Registration Pending": {
    tone: "neutral",
    icon: MailCheck,
    step: 0,
    editable: false,
    title: "Finish your registration",
    text: "Verify your email and phone number to open the free Sandbox.",
  },
  "Sandbox Active": {
    tone: "info",
    icon: FlaskConical,
    step: 1,
    editable: true,
    title: "Sandbox is ready",
    text: "Build and test with sample data. When you're ready for real customers, apply for Production.",
  },
  "Business Information Required": {
    tone: "warning",
    icon: ClipboardList,
    step: 2,
    editable: true,
    title: "Complete your business details",
    text: "Add your company information, business documents, agreements and plan, then send the request.",
  },
  "Under Review": {
    tone: "brand",
    icon: FileSearch,
    step: 3,
    editable: false,
    title: "Your request is being reviewed",
    text: "Octify's compliance team is checking your application. You'll get an email when there's a decision.",
  },
  "Additional Information Required": {
    tone: "warning",
    icon: Hourglass,
    step: 3,
    editable: true,
    title: "Octify needs a few more details",
    text: "Update the items the reviewer asked for and send the request again.",
  },
  Approved: {
    tone: "success",
    icon: BadgeCheck,
    step: 4,
    editable: false,
    title: "Approved for Production",
    text: "Your application is approved. Production is switched on as soon as activation finishes.",
  },
  Rejected: {
    tone: "danger",
    icon: CircleX,
    step: 4,
    editable: false,
    title: "Production access wasn't approved",
    text: "Your Sandbox stays available. Read the reason below or contact support to talk it through.",
  },
  "Production Active": {
    tone: "success",
    icon: Rocket,
    step: 5,
    editable: false,
    title: "Production is active",
    text: "You can verify real customers. Switch to Production from the top bar.",
  },
  Suspended: {
    tone: "danger",
    icon: Ban,
    step: null,
    editable: false,
    title: "Your account is suspended",
    text: "Some features are restricted until Octify lifts the suspension.",
  },
  Closed: {
    tone: "neutral",
    icon: Archive,
    step: null,
    editable: false,
    title: "Your account is closed",
    text: "Octify keeps the records it must retain by law. You can still ask for a copy of your data.",
  },
};

export const STATUS_OPTIONS = Object.keys(STATUSES).map((status) => ({ value: status, label: status }));

export const TIMELINE = [
  { step: 0, label: "Registration", statuses: ["Registration Pending"] },
  { step: 1, label: "Sandbox active", statuses: ["Sandbox Active"] },
  { step: 2, label: "Business information", statuses: ["Business Information Required"] },
  { step: 3, label: "Octify review", statuses: ["Under Review", "Additional Information Required"] },
  { step: 4, label: "Decision", statuses: ["Approved", "Rejected"] },
  { step: 5, label: "Production active", statuses: ["Production Active"] },
];

export const RESTRICTED_STATUSES = ["Suspended", "Closed"];
export const PRODUCTION_STATUS = "Production Active";

export const STEPS = [
  { id: "company", to: "/onboarding/company", label: "Company information", short: "Company" },
  { id: "business", to: "/onboarding/business", label: "Business verification", short: "Business" },
  { id: "agreements", to: "/onboarding/agreements", label: "Agreements & plan", short: "Agreements" },
  { id: "review", to: "/onboarding/review", label: "Review & submit", short: "Submit" },
];

export const INDUSTRY_OPTIONS = [
  { value: "bank", label: "Bank" },
  { value: "nbfc", label: "NBFC / lending" },
  { value: "fintech", label: "Fintech" },
  { value: "payments", label: "Payments / remittance" },
  { value: "insurance", label: "Insurance" },
  { value: "investment", label: "Investment / brokerage" },
  { value: "crypto", label: "Digital assets" },
  { value: "telecom", label: "Telecom" },
  { value: "marketplace", label: "Marketplace / gig economy" },
  { value: "gaming", label: "Gaming" },
  { value: "other", label: "Other" },
];

// Industries that need a business licence before Production.
export const REGULATED_INDUSTRIES = ["bank", "nbfc", "payments", "insurance", "investment", "crypto"];

export const VOLUME_OPTIONS = [
  { value: "lt1k", label: "Under 1,000 a month" },
  { value: "1k-10k", label: "1,000 – 10,000 a month" },
  { value: "10k-50k", label: "10,000 – 50,000 a month" },
  { value: "50k-200k", label: "50,000 – 200,000 a month" },
  { value: "gt200k", label: "More than 200,000 a month" },
];

export const USE_OPTIONS = [
  { value: "onboarding", label: "Customer onboarding" },
  { value: "accounts", label: "Account opening" },
  { value: "lending", label: "Loan applications" },
  { value: "payments", label: "Payments and wallets" },
  { value: "age", label: "Age checks" },
  { value: "reverify", label: "Re-verifying existing customers" },
  { value: "kyb", label: "Verifying business customers (KYB)" },
];

export const SERVICE_OPTIONS = [
  { value: "document", label: "Identity document" },
  { value: "liveness", label: "Liveness" },
  { value: "face", label: "Face matching" },
  { value: "email", label: "Email verification" },
  { value: "phone", label: "Phone verification" },
  { value: "device", label: "Device and IP" },
  { value: "questionnaire", label: "Questionnaires" },
  { value: "age", label: "Age estimation" },
  { value: "address", label: "Proof of address" },
  { value: "kyb", label: "Business verification (KYB)" },
  { value: "video", label: "Video KYC" },
];

export const OWNER_TYPE_OPTIONS = [
  { value: "person", label: "Person" },
  { value: "company", label: "Company" },
];

export const FILE_RULES = {
  accept: ["application/pdf", "image/png", "image/jpeg"],
  acceptLabel: "PDF, PNG or JPG",
  maxBytes: 10 * 1024 * 1024,
};

// Extra documents by registration country (PR-024). To confirm with the compliance team.
export const COUNTRY_DOCUMENTS = {
  IN: [
    { id: "gst", label: "GST registration certificate" },
    { id: "pan", label: "Company PAN card" },
  ],
  NG: [
    { id: "cac", label: "CAC certificate of incorporation" },
    { id: "cacStatus", label: "CAC status report" },
  ],
  GH: [{ id: "form3", label: "Form 3 (company particulars)" }],
  TZ: [{ id: "brela", label: "BRELA certificate of incorporation" }],
  US: [
    { id: "ein", label: "IRS EIN confirmation letter" },
    { id: "goodStanding", label: "State certificate of good standing" },
  ],
};

export const DEFAULT_COUNTRY_DOCUMENTS = [{ id: "regulator", label: "Any document your regulator requires" }];

export function getCountryDocuments(countryCode) {
  return COUNTRY_DOCUMENTS[countryCode] ?? DEFAULT_COUNTRY_DOCUMENTS;
}

export const AGREEMENTS = [
  {
    id: "terms",
    title: "Terms of Service",
    version: "v2.1",
    summary: "How you may use Octify, service levels, fees and how either side can end the contract.",
  },
  {
    id: "dpa",
    title: "Data Processing Agreement",
    version: "v1.4",
    summary: "Octify processes your customers' personal data only on your instructions and keeps it secure.",
  },
  {
    id: "aup",
    title: "Acceptable Use Policy",
    version: "v1.0",
    summary: "Verification may only be used for lawful onboarding, compliance and fraud prevention.",
  },
  {
    id: "privacy",
    title: "Privacy Notice",
    version: "v1.2",
    summary: "What Octify does with the information about your company and your team.",
  },
];

// Commercial arrangements (PR-293). All plans are prepaid from the wallet (PR-300).
export const PLANS = [
  {
    id: "payg",
    title: "Pay per verification",
    text: "Pay for each completed verification session. Best to start with.",
  },
  {
    id: "feature",
    title: "Pay per feature",
    text: "Each check in a session is charged on its own, so you pay only for what each workflow uses.",
  },
  {
    id: "subscription",
    title: "Subscription",
    text: "A monthly allowance of verifications, paid from the wallet at the start of each month.",
  },
  {
    id: "volume",
    title: "Volume pricing",
    text: "Lower prices as your monthly volume grows. For steady, high traffic.",
  },
  {
    id: "enterprise",
    title: "Enterprise",
    text: "Custom prices and terms agreed with Octify Sales. Still prepaid from the wallet.",
  },
];

export const SANDBOX_FEATURES = [
  { label: "Explore the Client Portal", to: "/dashboard" },
  { label: "Create test workflows", to: "/workflows", module: "workflows" },
  { label: "Generate test API keys", to: "/developers", module: "developers" },
  { label: "Create test verification sessions", to: "/verifications/users", module: "verifications" },
  { label: "Simulate verification results", to: "/verifications/users", module: "verifications" },
  { label: "Test webhook delivery", to: "/developers", module: "developers" },
  { label: "Explore available integrations", to: "/developers", module: "developers" },
];

export const PRODUCTION_FEATURES = [
  "Use the Production environment",
  "Generate production API keys",
  "Configure production workflows and webhooks",
  "Configure storage",
  "Manage production billing",
  "Create real customer verification sessions",
];

// What suspension and closure change (PR-028). Final rules come from Octify policy.
export const RESTRICTION_IMPACT = [
  { id: "newSessions", label: "New verification sessions", Suspended: "Blocked", Closed: "Blocked" },
  {
    id: "existingSessions",
    label: "Sessions already in progress",
    Suspended: "Paused until the suspension is lifted",
    Closed: "Cancelled",
  },
  { id: "api", label: "API access", Suspended: "Read-only", Closed: "Turned off" },
  { id: "portal", label: "Portal access", Suspended: "Read-only", Closed: "Data export and support only" },
  { id: "webhooks", label: "Webhook delivery", Suspended: "Paused", Closed: "Turned off" },
  { id: "billing", label: "Billing", Suspended: "No new charges; top-ups allowed", Closed: "Final statement issued" },
  { id: "export", label: "Data export", Suspended: "Allowed", Closed: "Allowed for the retention period" },
  {
    id: "retention",
    label: "Data retention",
    Suspended: "Unchanged",
    Closed: "Records kept as the law requires, then deleted",
  },
];

export const ALLOWED_IMPACT = ["Allowed", "Unchanged", "Allowed for the retention period"];

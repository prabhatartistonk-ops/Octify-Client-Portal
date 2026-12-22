import { DEMO_DOMAIN } from "../../../lib/demoData";

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(Date.now() - ms).toISOString();

// Company-wide sign-in rules (PR-016, PR-017, PR-019).
export const DEMO_ORG_SECURITY = {
  enforceTwoFactor: true,
  methods: { authenticator: true, email: true },
  idleTimeout: "30",
  sessionLength: "12",
  sso: { status: "none", protocol: "saml", metadataUrl: "", domain: DEMO_DOMAIN, enforce: false },
};

export const DEMO_SECURITY_ALERTS = [
  {
    id: "sa_12",
    severity: "High",
    title: "Sign-in blocked from an unrecognised device",
    detail: "3 failed attempts on prabhat@ from Firefox on Linux, location unknown. The account was not accessed.",
    at: ago(5 * DAY + 4 * HOUR),
    status: "Open",
  },
  {
    id: "sa_11",
    severity: "Medium",
    title: "API key used from a new IP address",
    detail: "Sandbox key ending 7Kq2 was used from 34.93.18.201 for the first time.",
    at: ago(1 * DAY + 3 * HOUR),
    status: "Open",
  },
  {
    id: "sa_10",
    severity: "Low",
    title: "Webhook signing secret rotated",
    detail: "Core banking endpoint got a new secret. The old one worked for 24 hours more.",
    at: ago(4 * DAY),
    status: "Reviewed",
    reviewedBy: "usr_arjun",
  },
  {
    id: "sa_9",
    severity: "Medium",
    title: "Many sessions from one device",
    detail:
      "12 verification sessions from the same device in 1 hour in Credit Cards. Fraud & Risk rule FR-104 flagged them.",
    at: ago(6 * DAY),
    status: "Reviewed",
    reviewedBy: "usr_neha",
  },
  {
    id: "sa_8",
    severity: "Low",
    title: "Team member signed in without two-factor",
    detail: "Rahul Verma hasn't set up two-factor sign-in yet. Enforcement asks him at the next sign-in.",
    at: ago(9 * DAY),
    status: "Reviewed",
    reviewedBy: "usr_prabhat",
  },
];

// Consent and authorisation records per session (PR-388).
export const DEMO_CONSENTS = [
  {
    session: "ses_8f21c0",
    ref: "APP-20431",
    workspace: "ws_savings",
    notice: "Privacy notice v4.2 (English)",
    type: "Explicit consent, biometric processing",
    purpose: "Opening a savings account",
    at: ago(8 * MIN),
  },
  {
    session: "ses_8f1f45",
    ref: "APP-20428",
    workspace: "ws_loans",
    notice: "Privacy notice v4.2 (Hindi)",
    type: "Explicit consent, biometric processing",
    purpose: "Personal loan application",
    at: ago(26 * MIN),
  },
  {
    session: "ses_8f1d77",
    ref: "APP-20418",
    workspace: "ws_savings",
    notice: "Privacy notice v4.2 (English)",
    type: "Explicit consent, biometric processing",
    purpose: "Opening a savings account",
    at: ago(1 * HOUR),
  },
  {
    session: "ses_8f1a02",
    ref: "APP-20409",
    workspace: "ws_cards",
    notice: "Privacy notice v4.1 (English)",
    type: "Explicit consent",
    purpose: "Credit card application",
    at: ago(3 * HOUR),
  },
  {
    session: "ses_8f16e9",
    ref: "APP-20391",
    workspace: "ws_loans",
    notice: "Privacy notice v4.2 (English)",
    type: "Explicit consent, government database check",
    purpose: "Personal loan application",
    at: ago(5 * HOUR),
  },
  {
    session: "ses_8f12b4",
    ref: "APP-20377",
    workspace: "ws_cards",
    notice: "Privacy notice v4.1 (English)",
    type: "Explicit consent, biometric processing",
    purpose: "Credit card application",
    at: ago(1 * DAY),
  },
];

// Security activity reports, one a month (PR-395).
export const DEMO_SECURITY_REPORTS = [
  {
    id: "sr_2026_11",
    period: "November 2026",
    signIns: 1240,
    blocked: 14,
    alerts: 6,
    keyChanges: 4,
    generatedAt: ago(21 * DAY),
  },
  {
    id: "sr_2026_10",
    period: "October 2026",
    signIns: 1182,
    blocked: 9,
    alerts: 3,
    keyChanges: 2,
    generatedAt: ago(52 * DAY),
  },
  {
    id: "sr_2026_09",
    period: "September 2026",
    signIns: 1093,
    blocked: 11,
    alerts: 5,
    keyChanges: 6,
    generatedAt: ago(82 * DAY),
  },
];

/*
  Where each kind of data is kept and processed (PR-390, PR-391). PROPOSAL: regions come from the platform
  and compliance teams; these match the demo company's own S3 bucket in Mumbai.
*/
export const DEMO_RESIDENCY = [
  {
    data: "Verification files (documents, images)",
    where: "Your S3 bucket, Mumbai (ap-south-1)",
    note: "Your company storage",
  },
  { data: "Temporary processing", where: "India (Mumbai)", note: "Deleted within 24 hours of the decision" },
  {
    data: "AI processing (OCR, face match, liveness)",
    where: "India (Mumbai)",
    note: "Images are not kept by the model or used to train it",
  },
  { data: "Backups", where: "India (Hyderabad)", note: "Encrypted, kept 35 days" },
  { data: "Logs and audit records", where: "India (Mumbai)", note: "No document images or secrets" },
  {
    data: "Third-party providers",
    where: "Per country, see country rules",
    note: "Government databases and phone checks in the customer's country",
  },
];

/*
  Country rules (PR-389). PROPOSAL: example values for reviewing the screen. The compliance team confirms each
  country before launch.
*/
export const DEMO_COUNTRY_RULES = {
  IN: {
    documents: "Aadhaar (masked), PAN, passport, voter ID, driving licence",
    information: "Name, date of birth, address",
    biometrics: "Allowed with explicit consent",
    authorisation: "Consent recorded in the session",
    retention: "5 years after the relationship ends",
    residency: "Kept in India",
    restrictions: "Full Aadhaar number never stored",
    reporting: "Suspicious activity reported by the client",
  },
  NG: {
    documents: "NIN slip, passport, driving licence, voter card",
    information: "Name, date of birth, NIN",
    biometrics: "Allowed with explicit consent",
    authorisation: "Consent recorded in the session",
    retention: "5 years",
    residency: "Copies may be processed outside Nigeria with safeguards",
    restrictions: "NIN lookups only for the stated purpose",
    reporting: "As required by the client's regulator",
  },
  GH: {
    documents: "Ghana Card, passport, driving licence",
    information: "Name, date of birth, Ghana Card number",
    biometrics: "Allowed with explicit consent",
    authorisation: "Consent recorded in the session",
    retention: "6 years",
    residency: "No local storage requirement",
    restrictions: "None beyond the general rules",
    reporting: "As required by the client's regulator",
  },
  TZ: {
    documents: "National ID (NIDA), passport, Zanzibar resident ID",
    information: "Name, date of birth, NIDA number",
    biometrics: "Allowed with explicit consent",
    authorisation: "Consent recorded in the session",
    retention: "5 years",
    residency: "No local storage requirement",
    restrictions: "None beyond the general rules",
    reporting: "As required by the client's regulator",
  },
  JM: {
    documents: "Passport, driving licence, voter ID",
    information: "Name, date of birth, TRN",
    biometrics: "Allowed with explicit consent",
    authorisation: "Consent recorded in the session",
    retention: "7 years",
    residency: "No local storage requirement",
    restrictions: "None beyond the general rules",
    reporting: "As required by the client's regulator",
  },
};

export const PRIVACY_RIGHTS = [
  ["Access", "A customer asks for a copy of what was collected about them."],
  ["Correction", "Wrong details are corrected and the change is recorded."],
  ["Deletion", "Data is deleted unless a legal hold or minimum retention applies."],
  ["Portability", "A copy is given in a common, machine-readable format."],
  ["Restriction", "Processing is paused while a complaint is looked at."],
];

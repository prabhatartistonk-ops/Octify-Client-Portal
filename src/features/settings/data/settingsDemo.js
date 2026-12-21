import { getCountry } from "../../../lib/countries";
import { DEMO_USER } from "../../../lib/demoData";
/*
  Demo data for the Profile and Security settings (UI phase, no API).
  Replace with API data when the account service is connected.
*/

// Planned languages (PRD 62.1).
export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "sw", label: "Swahili" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "ht", label: "Haitian Creole" },
];

export const TIME_ZONE_OPTIONS = [
  "Asia/Kolkata",
  "Africa/Dar_es_Salaam",
  "Africa/Lagos",
  "Africa/Accra",
  "Africa/Monrovia",
  "America/Nassau",
  "America/Havana",
  "America/Barbados",
  "America/Santo_Domingo",
  "America/Port_of_Spain",
  "America/Jamaica",
  "America/Port-au-Prince",
  "America/New_York",
  "UTC",
].map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") }));

// Notification categories (PR-332). Security alerts are mandatory (PR-334).
export const NOTIFICATION_PREFERENCES = [
  { id: "verifications", label: "Verification updates", description: "Approvals, rejections and resubmissions." },
  { id: "reviews", label: "Review assignments", description: "When a record is assigned to you." },
  { id: "billing", label: "Billing and wallet alerts", description: "Low balance, top-ups and invoices." },
  { id: "security", label: "Security alerts", description: "New sign-ins and account changes.", mandatory: true },
];

export const DEMO_PROFILE = {
  fullName: DEMO_USER.name,
  email: DEMO_USER.email,
  phone: `${getCountry(DEMO_USER.phoneCountry)?.dial} ${DEMO_USER.phone}`,
  language: DEMO_USER.language,
  timeZone: DEMO_USER.timeZone,
  avatarUrl: "",
  notifications: { verifications: true, reviews: true, billing: false, security: true },
};

export const DEMO_TWO_FACTOR = {
  enabled: true,
  method: "authenticator",
  enforcedByCompany: true,
  secret: "JBSW Y3DP EHPK 3PXP",
  recoveryCodes: [
    "OCTF-7Q2M-K9XD",
    "OCTF-4HV8-TT2P",
    "OCTF-M3ZX-8QWE",
    "OCTF-P9LA-2CVN",
    "OCTF-6RDU-JK4S",
    "OCTF-W2BE-71HY",
    "OCTF-XN5G-QF3T",
    "OCTF-C8KJ-ZD6M",
  ],
};

export const DEMO_SESSIONS = [
  {
    id: "ses_current",
    device: "desktop",
    browser: "Chrome 131",
    os: "Windows 11",
    location: "Noida, India",
    ip: "103.21.58.146",
    lastActive: new Date().toISOString(),
    current: true,
  },
  {
    id: "ses_mobile",
    device: "mobile",
    browser: "Safari",
    os: "iOS 18",
    location: "Delhi, India",
    ip: "49.36.112.20",
    lastActive: "2026-12-18T16:42:00Z",
  },
  {
    id: "ses_laptop",
    device: "desktop",
    browser: "Edge 131",
    os: "macOS 15",
    location: "Mumbai, India",
    ip: "122.161.74.9",
    lastActive: "2026-12-15T09:10:00Z",
  },
];

// result: success | failed | blocked. suspicious marks an unusual sign-in (PR-018).
export const DEMO_LOGIN_ACTIVITY = [
  { id: "log_1", at: "2026-12-19T06:05:00Z", result: "success", device: "Chrome on Windows", location: "Noida, India" },
  { id: "log_2", at: "2026-12-18T16:41:00Z", result: "success", device: "Safari on iPhone", location: "Delhi, India" },
  {
    id: "log_3",
    at: "2026-12-17T02:13:00Z",
    result: "blocked",
    device: "Firefox on Linux",
    location: "Unknown location",
    suspicious: true,
  },
  { id: "log_4", at: "2026-12-16T11:20:00Z", result: "failed", device: "Chrome on Windows", location: "Noida, India" },
  { id: "log_5", at: "2026-12-15T09:09:00Z", result: "success", device: "Edge on macOS", location: "Mumbai, India" },
];

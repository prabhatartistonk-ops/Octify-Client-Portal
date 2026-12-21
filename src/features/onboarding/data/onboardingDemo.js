import { DEMO_COMPANY, DEMO_USER } from "../../../lib/demoData";
// UI-phase demo data for onboarding. Replace with the onboarding API; keep the same shapes.

export const EMPTY_ADDRESS = { line1: "", line2: "", city: "", region: "", postalCode: "", country: "" };

export const EMPTY_COMPANY = {
  legalName: "",
  tradingName: "",
  registrationCountry: "",
  registrationNumber: "",
  address: EMPTY_ADDRESS,
  website: "",
  industry: "",
  description: "",
  contactName: "",
  contactTitle: "",
  contactEmail: "",
  contactPhoneCountry: "IN",
  contactPhone: "",
  expectedVolume: "",
  intendedUse: [],
  intendedUseDetails: "",
};

export const EMPTY_BUSINESS = {
  registrationCertificate: [],
  licenceNumber: "",
  licenceAuthority: "",
  licences: [],
  taxId: "",
  taxDocument: [],
  registeredSameAsBusiness: true,
  registeredAddress: EMPTY_ADDRESS,
  addressProof: [],
  repName: "",
  repTitle: "",
  repEmail: "",
  repPhoneCountry: "IN",
  repPhone: "",
  repNationality: "",
  repIdDocument: [],
  repAuthority: [],
  owners: [],
  noMajorOwner: false,
  ownershipChart: [],
  verifyCountries: [],
  services: [],
  useCase: "",
  countryDocs: {},
};

export const EMPTY_AGREEMENTS = { accepted: {}, signerName: "", signerTitle: "", plan: "" };

const daysAgo = (days, hour = 11) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const demoFile = (name, size, days) => ({
  id: `file_${name}`,
  name,
  size,
  type: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
  uploadedAt: daysAgo(days),
});

export const DEMO_COMPANY_INFO = {
  ...EMPTY_COMPANY,
  legalName: DEMO_COMPANY.legalName,
  tradingName: DEMO_COMPANY.name,
  registrationCountry: DEMO_COMPANY.registrationCountry,
  registrationNumber: DEMO_COMPANY.registrationNumber,
  address: DEMO_COMPANY.address,
  website: DEMO_COMPANY.website,
  industry: DEMO_COMPANY.industry,
  description: DEMO_COMPANY.description,
  contactName: DEMO_USER.name,
  contactTitle: DEMO_USER.title,
  contactEmail: DEMO_USER.email,
  contactPhoneCountry: DEMO_USER.phoneCountry,
  contactPhone: DEMO_USER.phone,
  expectedVolume: "10k-50k",
  intendedUse: ["onboarding", "accounts", "lending"],
};

// Filled business details, used when the demo jumps to a status after submission.
export const DEMO_BUSINESS_FILLED = {
  ...EMPTY_BUSINESS,
  registrationCertificate: [demoFile("certificate-of-incorporation.pdf", 482000, 6)],
  licenceNumber: "RBI/BANK/2019/0457",
  licenceAuthority: "Reserve Bank of India",
  licences: [demoFile("rbi-banking-licence.pdf", 1240000, 6)],
  taxId: "AABCA1234F",
  taxDocument: [demoFile("tax-registration.pdf", 210000, 6)],
  repName: DEMO_USER.name,
  repTitle: DEMO_USER.title,
  repEmail: DEMO_USER.email,
  repPhoneCountry: DEMO_USER.phoneCountry,
  repPhone: DEMO_USER.phone,
  repNationality: "IN",
  repIdDocument: [demoFile("representative-passport.jpg", 860000, 6)],
  repAuthority: [demoFile("board-resolution.pdf", 330000, 6)],
  owners: [
    { id: "own_1", type: "company", name: "Acme Holdings Pvt Ltd", country: "IN", share: "62" },
    { id: "own_2", type: "person", name: "Ritu Sharma", country: "IN", share: "26" },
  ],
  verifyCountries: ["IN", "NG", "GH"],
  services: ["document", "liveness", "face", "phone", "device"],
  useCase: "Verify new retail customers before opening savings accounts and approving personal loans.",
  countryDocs: {
    gst: [demoFile("gst-certificate.pdf", 190000, 6)],
    pan: [demoFile("company-pan.jpg", 240000, 6)],
  },
};

export const DEMO_AGREEMENTS_FILLED = {
  accepted: Object.fromEntries(
    ["terms", "dpa", "aup", "privacy"].map((id) => [id, { at: daysAgo(5), by: DEMO_USER.name }]),
  ),
  signerName: DEMO_USER.name,
  signerTitle: DEMO_USER.title,
  plan: "volume",
};

export const DEMO_HISTORY = [
  { id: "h1", at: daysAgo(14, 10), actor: "You", title: "Company registered", note: "" },
  { id: "h2", at: daysAgo(14, 10), actor: "You", title: "Email and phone verified", note: "" },
  {
    id: "h3",
    at: daysAgo(14, 11),
    actor: "Octify",
    title: "Status changed to Sandbox Active",
    note: "Initial registration checks passed.",
  },
];

export const DEMO_REQUESTS = [
  {
    id: "rq_1",
    section: "business",
    label: "Business licence",
    message: "The licence copy is cut off at the bottom. Upload the full document, all pages.",
  },
  {
    id: "rq_2",
    section: "business",
    label: "Ownership information",
    message: "Add the people who own or control Acme Holdings Pvt Ltd.",
  },
  {
    id: "rq_3",
    section: "company",
    label: "Business address",
    message: "The address doesn't match the registration certificate. Please check the postal code.",
  },
];

export const DEMO_CONDITIONS = [
  "Video KYC is not enabled yet. Ask your account manager when you need it.",
  "Production is limited to 50,000 sessions a month until the 90-day review.",
];

export const DEMO_REJECTION = `We couldn't confirm that ${DEMO_COMPANY.legalName} holds a valid licence for the services listed. You can contact support to discuss a new application.`;

export const DEMO_SUSPENSION = "Unpaid wallet shortfall past the allowed limit. Top up to restore full access.";

export const DEMO_SANDBOX_USAGE = [
  { id: "sessions", label: "Test sessions this month", used: 37, limit: 100 },
  { id: "keys", label: "Test API keys", used: 2, limit: 5 },
  { id: "webhooks", label: "Webhook endpoints", used: 1, limit: 3 },
];

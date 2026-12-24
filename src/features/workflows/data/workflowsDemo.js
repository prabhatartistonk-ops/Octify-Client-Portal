/*
  Demo workflows for the UI phase. They extend the shared list in lib/demoData.js (used by Verifications
  and the Dashboard) and the business workflows of Business verifications, so every module shows the same
  names, versions and statuses. Each workflow holds a full builder config and its published versions.
*/
import { DEMO_USER, DEMO_WORKFLOWS } from "../../../lib/demoData";
import { KYB_WORKFLOWS } from "../../business/data/businessDemo";
import {
  DEFAULT_DECISIONS,
  DEFAULT_RETRIES,
  DEFAULT_SCREENS,
  DEFAULT_SESSION,
  DEFAULT_THRESHOLDS,
} from "./workflowsConfig";
import { marketOf } from "./markets";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const daysAgo = (days) => new Date(NOW - days * DAY).toISOString();

// Settings a step starts with when it's added.
export function defaultSettings(key) {
  switch (key) {
    case "consent":
      return { notice: "Privacy notice v2.1", languages: ["English"] };
    case "document":
      return { expired: "reject", autoCapture: true, manualFallback: true };
    case "ocr":
      return {
        required: ["Full name", "Date of birth", "Document number", "Expiry date"],
        optional: ["Address"],
        onFailure: "recapture",
      };
    case "liveness":
      return { method: "Active", actions: ["Blink", "Turn head"], alternative: "passive" };
    case "face":
      return { reference: "document", unsuitable: "recapture" };
    case "email":
      return { method: "One-time code", disposable: "flag", codeExpiry: 10, resendWait: 60, maxResends: 3 };
    case "phone":
      return { channel: "SMS", virtual: "flag", codeExpiry: 5, resendWait: 60, maxResends: 3 };
    case "device":
      return {
        signals: [
          "VPN or proxy",
          "Tor network",
          "Emulator",
          "Rooted or jailbroken device",
          "Virtual or manipulated camera",
        ],
      };
    case "questionnaire":
      return { questions: [] };
    case "age":
      return { minimumAge: 18, allowedGap: 5, onGap: "review" };
    case "address":
      return { documents: ["Electricity bill", "Bank statement"], maxAgeMonths: 3, capture: true, upload: true };
    case "government":
      return { matchFields: ["Full name", "Date of birth"], onFailure: "review" };
    case "kyb":
      return {
        ownershipChecks: true,
        authorityChecks: true,
        fields: ["Registered name", "Registration number", "Jurisdiction"],
      };
    case "video":
      return { agents: "ai", fallback: false, recording: false };
    default:
      return {};
  }
}

const step = (key, mode = "Mandatory", settings) => ({ key, mode, settings: settings ?? defaultSettings(key) });

const allDocuments = (codes) =>
  Object.fromEntries(
    codes.map((code) => [
      code,
      marketOf(code)
        .documents.filter((doc) => doc.available !== false)
        .map((doc) => doc.id),
    ]),
  );

const LOAN_QUESTIONS = [
  {
    id: "q_employment",
    title: "What is your employment status?",
    description: "",
    type: "dropdown",
    placeholder: "Choose one",
    required: true,
    options: ["Employed", "Self-employed", "Student", "Not working"],
    validation: {},
    showIf: null,
    translations: { Hindi: "आपकी रोज़गार स्थिति क्या है?" },
  },
  {
    id: "q_employer",
    title: "Employer name",
    description: "As shown on your salary slip.",
    type: "short",
    placeholder: "Company name",
    required: true,
    options: [],
    validation: { minLength: 2, maxLength: 80 },
    showIf: { question: "q_employment", equals: "Employed" },
    translations: {},
  },
  {
    id: "q_business",
    title: "What does your business do?",
    description: "",
    type: "long",
    placeholder: "",
    required: true,
    options: [],
    validation: { maxLength: 300 },
    showIf: { question: "q_employment", equals: "Self-employed" },
    translations: {},
  },
  {
    id: "q_income",
    title: "Monthly income",
    description: "In your local currency.",
    type: "number",
    placeholder: "0",
    required: true,
    options: [],
    validation: { min: 0, max: 100000000 },
    showIf: null,
    translations: {},
  },
  {
    id: "q_declaration",
    title: "I confirm the information I gave is true and complete.",
    description: "",
    type: "declaration",
    placeholder: "",
    required: true,
    options: [],
    validation: {},
    showIf: null,
    translations: {},
  },
];

export function config({
  steps,
  countries,
  conditions = [],
  decisions = {},
  thresholds = {},
  retries = {},
  session = {},
  documentRules = {},
  documents,
  screens = {},
}) {
  return {
    steps,
    countries,
    documents: { ...allDocuments(countries), ...documents },
    documentRules,
    conditions,
    thresholds: { ...DEFAULT_THRESHOLDS, ...thresholds },
    decisions: { ...DEFAULT_DECISIONS, ...decisions },
    retries: { ...DEFAULT_RETRIES, ...retries },
    session: { ...DEFAULT_SESSION, ...session },
    screens: { ...DEFAULT_SCREENS, ...screens },
  };
}

// Full builder config for the shared workflows, matching their steps in lib/demoData.js.
const CONFIGS = {
  wf_retail: config({
    steps: [step("consent"), step("document"), step("liveness"), step("face"), step("phone"), step("device")],
    countries: ["IN", "NG", "GH", "TZ", "JM"],
    documentRules: { aadhaar: { versions: ["2019 layout"] } },
    conditions: [
      { id: "c1", field: "risk", value: "High", action: "review", target: null },
      { id: "c2", field: "uncertain", value: "face", action: "review", target: null },
    ],
  }),
  wf_loans: config({
    steps: [
      step("consent", "Mandatory", { notice: "Privacy notice v2.1", languages: ["English", "Hindi", "Swahili"] }),
      step("document"),
      step("ocr"),
      step("liveness"),
      step("face"),
      step("email"),
      step("phone"),
      step("device"),
      step("address", "Conditional"),
      step("questionnaire", "Mandatory", { questions: LOAN_QUESTIONS }),
    ],
    countries: ["IN", "TZ", "NG"],
    conditions: [
      { id: "c1", field: "country", value: "NG", action: "addStep", target: "address" },
      { id: "c2", field: "country", value: "TZ", action: "addStep", target: "address" },
      { id: "c3", field: "risk", value: "High", action: "review", target: null },
      {
        id: "c4",
        field: "answer",
        value: { question: "q_employment", equals: "Self-employed" },
        action: "extraDocument",
        target: null,
      },
      { id: "c5", field: "uncertain", value: "ocr", action: "askQuestion", target: "q_income" },
    ],
    thresholds: { faceMatch: 0.85 },
    retries: { document: 4, other: 1 },
    screens: {
      welcome: {
        purpose: "We check your identity and income before we can look at your loan application.",
        instructions: "Have your ID and a recent bill ready.",
        showTime: true,
      },
      redirects: {
        success: "https://loans.acmebank.example/apply/next",
        failure: "https://loans.acmebank.example/apply/help",
      },
    },
    session: { validityHours: 72 },
  }),
  wf_video: config({
    steps: [
      step("consent"),
      step("document"),
      step("liveness"),
      step("face"),
      step("video", "Mandatory", { agents: "both", fallback: true, recording: false }),
    ],
    countries: ["US", "IN"],
  }),
  wf_cards: config({
    steps: [
      step("consent"),
      step("document"),
      step("liveness"),
      step("face"),
      step("email"),
      step("device"),
      step("age"),
    ],
    countries: ["IN", "GH", "NG", "JM", "US"],
    decisions: { riskMedium: "review", vpn: "review" },
    thresholds: { ocrConfidence: 90, documentValidityDays: 30 },
    conditions: [{ id: "c1", field: "documentType", value: "us_dl", action: "review", target: null }],
  }),
  wf_pilot: config({
    steps: [step("consent"), step("document"), step("liveness"), step("face")],
    countries: ["IN"],
  }),
  wf_legacy: config({
    steps: [step("consent"), step("document"), step("liveness"), step("face"), step("phone")],
    countries: ["IN"],
  }),
  wf_business: config({
    steps: [step("consent"), step("kyb"), step("device")],
    countries: ["GH", "NG", "IN"],
  }),
  wf_merchant: config({
    steps: [step("consent"), step("kyb")],
    countries: ["TZ", "JM"],
  }),
};

const DESCRIPTIONS = {
  wf_retail: "ID, selfie and phone check for new savings account customers.",
  wf_loans: "Full KYC with proof of address and income questions for loan applicants.",
  wf_video: "Live video check for customers whose automated check was rejected.",
  wf_cards: "ID, selfie, email and age check for credit card applicants.",
  wf_pilot: "Paused branch pilot. Kept for reference.",
  wf_legacy: "Replaced by Retail onboarding. Kept for old sessions.",
  wf_business: "Registration, ownership and representative checks for business accounts.",
  wf_merchant: "Light business check for merchants accepting card payments.",
};

const PEOPLE = [DEMO_USER.id, "usr_neha"];

// Earlier published versions, each a little different, so versions can be compared (PR-058).
function history(id, current, base) {
  const versions = [];
  for (let number = 1; number <= current; number += 1) {
    const back = current - number;
    const steps = base.steps.filter((item, index) => index < base.steps.length - back || item.key === "consent");
    versions.push({
      version: number,
      publishedAt: daysAgo(10 + back * 34),
      publishedBy: PEOPLE[number % 2],
      config: { ...base, steps, retries: { ...base.retries, document: back ? 2 : base.retries.document } },
      note: number === 1 ? "First version" : back === 0 ? "Current live version" : "Earlier version",
    });
  }
  return versions;
}

const KYB = KYB_WORKFLOWS.map((item) => ({ ...item, workspaceId: "ws_savings", status: "Published" }));

export const DEMO_FULL_WORKFLOWS = [
  ...DEMO_WORKFLOWS.map((item) => ({ ...item, type: "kyc" })),
  ...KYB.map((item) => ({ ...item, type: "kyb" })),
].map((item, index) => {
  const base = CONFIGS[item.id];
  const published = item.status !== "Draft";
  return {
    id: item.id,
    name: item.name,
    description: DESCRIPTIONS[item.id] ?? "",
    workspaceId: item.workspaceId,
    type: item.type,
    status: item.status,
    version: item.version,
    config: base,
    draft: null,
    versions: published ? history(item.id, item.version, base) : [],
    createdAt: daysAgo(200 - index * 12),
    updatedAt: daysAgo(3 + index * 4),
    updatedBy: PEOPLE[index % 2],
  };
});

// Retail onboarding has an unpublished draft, so "editing a published workflow" can be seen (PR-058).
const retail = DEMO_FULL_WORKFLOWS.find((item) => item.id === "wf_retail");
retail.draft = {
  fromVersion: 4,
  config: {
    ...retail.config,
    steps: [
      ...retail.config.steps.slice(0, 5),
      { key: "email", mode: "Optional", settings: defaultSettings("email") },
      retail.config.steps[5],
    ],
  },
  updatedAt: daysAgo(1),
  updatedBy: "usr_neha",
};

// A workflow that has never been published and still has problems to fix.
DEMO_FULL_WORKFLOWS.push({
  id: "wf_gig",
  name: "Gig worker onboarding",
  description: "Quick onboarding for delivery and ride-share partners.",
  workspaceId: "ws_savings",
  type: "kyc",
  status: "Draft",
  version: 0,
  config: config({
    steps: [step("consent"), step("document"), step("face"), step("questionnaire", "Mandatory", { questions: [] })],
    countries: ["IN", "NG"],
    conditions: [{ id: "c1", field: "uncertain", value: "address", action: "addStep", target: "address" }],
    retries: { liveness: 0 },
  }),
  draft: null,
  versions: [],
  createdAt: daysAgo(2),
  updatedAt: daysAgo(1),
  updatedBy: DEMO_USER.id,
});

// India e-KYC with the India-only government check and OCR, so country-specific steps can be seen.
const ekyc = config({
  steps: [
    step("consent", "Mandatory", { notice: "Privacy notice v2.1", languages: ["English", "Hindi"] }),
    step("document"),
    step("ocr"),
    step("government"),
    step("liveness", "Mandatory", { method: "Passive", actions: [], alternative: "review" }),
    step("face", "Mandatory", { reference: "government", unsuitable: "review" }),
    step("address", "Optional"),
  ],
  countries: ["IN"],
  documents: { IN: ["aadhaar", "pan"] },
  documentRules: { aadhaar: { versions: ["2019 layout", "Older layout"] } },
  thresholds: { faceMatch: 0.9, livenessConfidence: 95 },
  decisions: { ocrLow: "resubmission" },
});
DEMO_FULL_WORKFLOWS.push({
  id: "wf_ekyc",
  name: "India e-KYC",
  description: "Aadhaar or PAN with an official database check, for customers in India.",
  workspaceId: "ws_cards",
  type: "kyc",
  status: "Published",
  version: 2,
  config: ekyc,
  draft: null,
  versions: history("wf_ekyc", 2, ekyc),
  createdAt: daysAgo(90),
  updatedAt: daysAgo(6),
  updatedBy: "usr_neha",
});

// Archived before it was ever published: it can only come back as a draft.
DEMO_FULL_WORKFLOWS.push({
  id: "wf_kiosk",
  name: "Kiosk self-service (cancelled)",
  description: "Idea for in-branch kiosks. Stopped before launch.",
  workspaceId: "ws_savings",
  type: "kyc",
  status: "Archived",
  version: 0,
  config: config({
    steps: [step("consent"), step("document"), step("liveness"), step("face")],
    countries: ["IN", "GH"],
  }),
  draft: null,
  versions: [],
  createdAt: daysAgo(120),
  updatedAt: daysAgo(80),
  updatedBy: DEMO_USER.id,
});

// The merchant KYB workflow has a draft too, so a business draft can be seen.
const merchant = DEMO_FULL_WORKFLOWS.find((item) => item.id === "wf_merchant");
merchant.draft = {
  fromVersion: 1,
  config: {
    ...merchant.config,
    steps: [...merchant.config.steps, step("device", "Optional")],
    countries: ["TZ", "JM", "GH"],
    documents: { ...merchant.config.documents, ...allDocuments(["GH"]) },
  },
  updatedAt: daysAgo(2),
  updatedBy: DEMO_USER.id,
};

// Sandbox test runs already made, so the Test tab has history (PR-056).
const run = (id, outcome, status, steps, version, hours, by = DEMO_USER.id) => ({
  id,
  outcome,
  status,
  steps,
  version,
  at: new Date(NOW - hours * 60 * 60 * 1000).toISOString(),
  by,
});
const passed = (keys) => keys.map((key) => ({ key, result: "Passed" }));
export const DEMO_TEST_RUNS = {
  wf_retail: [
    run(
      "test_r3",
      "review",
      "review",
      [
        ...passed(["consent", "document", "liveness"]),
        { key: "face", result: "Uncertain, sent to review" },
        ...["phone", "device"].map((key) => ({ key, result: "Not reached" })),
      ],
      "v5 draft",
      20,
    ),
    run(
      "test_r2",
      "success",
      "approved",
      passed(["consent", "document", "liveness", "face", "phone", "device"]),
      "v4",
      50,
      "usr_neha",
    ),
    run(
      "test_r1",
      "failed",
      "rejected",
      [
        ...passed(["consent", "document"]),
        { key: "liveness", result: "Failed" },
        ...["face", "phone", "device"].map((key) => ({ key, result: "Not reached" })),
      ],
      "v4",
      120,
    ),
  ],
  wf_loans: [
    run(
      "test_l2",
      "resubmission",
      "resubmission",
      [
        { key: "consent", result: "Passed" },
        { key: "document", result: "Image unreadable, asked again" },
      ],
      "v2",
      8,
    ),
    run(
      "test_l1",
      "provider",
      "processing",
      [
        ...passed(["consent", "document", "ocr", "liveness", "face", "email", "phone", "device"]),
        { key: "address", result: "Skipped (no rule matched)" },
        { key: "questionnaire", result: "Passed" },
      ],
      "v2",
      30,
      "usr_neha",
    ),
  ],
  wf_business: [
    run(
      "test_b1",
      "expired",
      "expired",
      [
        { key: "consent", result: "Passed" },
        { key: "kyb", result: "Customer stopped here; session expired" },
      ],
      "v2",
      72,
    ),
  ],
};

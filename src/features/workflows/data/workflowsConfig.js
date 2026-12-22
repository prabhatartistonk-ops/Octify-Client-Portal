/*
  Fixed lists for Workflows (screen guide section 7, PR-046 to PR-060) and Video KYC (PR-453 to PR-456).
  Platform minimums and maximums are demo values: the server sets and enforces the real ones.
*/

export const WORKFLOW_STATUSES = {
  Draft: { tone: "neutral", text: "Being built. Can't start sessions." },
  Published: { tone: "success", text: "Live. New sessions can use it." },
  Inactive: { tone: "warning", text: "Paused. No new sessions until reactivated." },
  Archived: { tone: "neutral", text: "Retired. No new sessions until reactivated." },
};

export const STEP_MODES = ["Mandatory", "Optional", "Conditional"];

/*
  Step library (PR-047). requires: steps that must come earlier (PR-048).
  anyOf: at least one of these must come earlier. platform: the platform adds it and it can't be removed.
  countries: available only for these markets. type: kyc or kyb workflows.
*/
export const STEP_LIBRARY = {
  consent: {
    label: "Customer consent",
    text: "Privacy notice the customer accepts before anything is captured.",
    category: "Start",
    platform: true,
    types: ["kyc", "kyb"],
  },
  document: {
    label: "Identity document",
    text: "Live capture of the accepted ID, with authenticity checks.",
    category: "Identity",
    types: ["kyc"],
  },
  ocr: {
    label: "OCR data extraction",
    text: "Reads name, date of birth, number and dates from the document.",
    category: "Identity",
    requires: ["document"],
    types: ["kyc"],
  },
  liveness: {
    label: "Liveness detection",
    text: "Confirms a real person is in front of the camera.",
    category: "Biometrics",
    types: ["kyc"],
  },
  face: {
    label: "Face matching",
    text: "Compares the live face with the photo on the document.",
    category: "Biometrics",
    requires: ["document"],
    anyOf: ["liveness", "video"],
    types: ["kyc"],
  },
  email: {
    label: "Email verification",
    text: "One-time code to the customer's email.",
    category: "Contact",
    types: ["kyc"],
  },
  phone: {
    label: "Phone verification",
    text: "One-time code to the customer's phone.",
    category: "Contact",
    types: ["kyc"],
  },
  device: {
    label: "Device and IP analysis",
    text: "VPN, proxy, emulator and other device signals for the risk score.",
    category: "Risk",
    types: ["kyc", "kyb"],
  },
  questionnaire: {
    label: "Custom questionnaire",
    text: "Your own questions, with conditions and validation.",
    category: "Data",
    types: ["kyc", "kyb"],
  },
  age: {
    label: "Age estimation",
    text: "Estimates age from the face and compares it with the date of birth.",
    category: "Biometrics",
    requires: ["document"],
    anyOf: ["liveness", "video"],
    types: ["kyc"],
  },
  address: {
    label: "Proof of address",
    text: "Utility bill or bank statement, matched to the customer's name and address.",
    category: "Data",
    requires: ["document"],
    types: ["kyc"],
  },
  government: {
    label: "Government database",
    text: "Checks the identity against an official source where available.",
    category: "Identity",
    requires: ["document"],
    countries: ["IN"],
    types: ["kyc"],
  },
  kyb: {
    label: "Business verification (KYB)",
    text: "Registration, documents, owners and representatives of a business.",
    category: "Business",
    types: ["kyb"],
  },
  video: {
    label: "Video KYC",
    text: "Scheduled call with an AI agent or your own agent.",
    category: "Biometrics",
    types: ["kyc"],
  },
};

export const STEP_CATEGORIES = ["Start", "Identity", "Biometrics", "Contact", "Risk", "Data", "Business"];

// Short reasons shown when a dependency is missing (PR-048).
export const DEPENDENCY_TEXT = {
  face: "Face matching needs the document photo and a live face (liveness or Video KYC) before it.",
  age: "Age estimation needs the date of birth from the document and a live face before it.",
  government: "The government check needs the identity details from the document before it.",
  address: "Proof of address matching needs the customer's name and details from the document before it.",
  ocr: "OCR reads the identity document, so the document step must come before it.",
};

// Thresholds (PR-052, PR-129). min = platform minimum, which can't be lowered.
export const THRESHOLDS = {
  faceMatch: {
    label: "Face match score",
    unit: "",
    step: 0.01,
    min: 0.7,
    max: 0.99,
    text: "Similarity needed to count as a match.",
  },
  ocrConfidence: {
    label: "OCR confidence",
    unit: "%",
    step: 1,
    min: 70,
    max: 99,
    text: "Below this, extracted fields go to review.",
  },
  livenessConfidence: {
    label: "Liveness confidence",
    unit: "%",
    step: 1,
    min: 80,
    max: 99,
    text: "Below this, the liveness check fails.",
  },
  documentValidityDays: {
    label: "Minimum document validity",
    unit: " days",
    step: 1,
    min: 0,
    max: 180,
    text: "The document must stay valid at least this long.",
  },
};

export const DEFAULT_THRESHOLDS = {
  faceMatch: 0.8,
  ocrConfidence: 85,
  livenessConfidence: 90,
  documentValidityDays: 0,
};

// Decision rules (PR-053): what each signal leads to. forbid: outcomes the platform never allows.
export const OUTCOMES = {
  approve: "Auto approve",
  reject: "Auto reject",
  review: "Manual review",
  resubmission: "Resubmission",
  none: "No effect",
};

export const DECISION_SIGNALS = [
  { id: "allPassed", label: "All mandatory checks passed", options: ["approve", "review"], step: null },
  {
    id: "expired",
    label: "Document expired",
    options: ["reject", "review", "resubmission"],
    forbid: ["approve"],
    step: "document",
  },
  { id: "tampering", label: "Document tampering suspected", options: ["reject", "review"], step: "document" },
  {
    id: "unreadable",
    label: "Image unreadable or side missing",
    options: ["resubmission", "review"],
    step: "document",
  },
  { id: "faceBelow", label: "Face match below threshold", options: ["reject", "review", "resubmission"], step: "face" },
  { id: "faceUncertain", label: "Face match uncertain", options: ["review", "resubmission"], step: "face" },
  { id: "livenessFailed", label: "Liveness failed", options: ["reject", "review", "resubmission"], step: "liveness" },
  { id: "ocrLow", label: "OCR confidence below threshold", options: ["review", "resubmission"], step: "ocr" },
  { id: "riskHigh", label: "Risk level High", options: ["review", "reject"], step: null },
  { id: "riskMedium", label: "Risk level Medium", options: ["approve", "review"], step: null },
  {
    id: "riskUnknown",
    label: "Risk level Unknown (not enough information)",
    options: ["review", "resubmission"],
    step: null,
  },
  { id: "vpn", label: "VPN or proxy detected", options: ["none", "review"], step: "device" },
  {
    id: "contactFailed",
    label: "Email or phone not confirmed",
    options: ["resubmission", "review", "reject"],
    step: null,
  },
  { id: "uncertain", label: "Any other uncertain result", options: ["review", "resubmission"], step: null },
];

// What happens when a service fails for technical reasons (PR-196). Never treated as an identity failure.
export const TECHNICAL_FAILURE = {
  retry: "Retry, then use an approved alternative provider",
  pending: "Keep the session pending and retry later",
  review: "Send to manual review",
  resubmission: "Ask the customer to resubmit",
};

export const DEFAULT_DECISIONS = {
  riskUnknown: "review",
  uncertain: "review",
  allPassed: "approve",
  expired: "reject",
  tampering: "review",
  unreadable: "resubmission",
  faceBelow: "reject",
  faceUncertain: "review",
  livenessFailed: "reject",
  ocrLow: "review",
  riskHigh: "review",
  riskMedium: "approve",
  vpn: "none",
  contactFailed: "resubmission",
};

// Platform rules that always win over company rules (PR-053). Shown locked at the top.
export const PLATFORM_RULES = [
  "An expired document is never approved automatically.",
  "A failed liveness check is never approved automatically.",
  "A VPN on its own is never a reason to reject.",
  "An incomplete Video KYC session is never approved automatically.",
];

// Conditional logic (PR-050): IF field op value THEN action target.
export const CONDITION_FIELDS = {
  country: { label: "Country is", values: "countries" },
  documentType: { label: "Document type is", values: "documents" },
  answer: { label: "Answer to question", values: "answers" },
  risk: { label: "Risk level is", values: ["High", "Medium", "Low"] },
  uncertain: { label: "Check result is uncertain", values: "steps" },
};

export const CONDITION_ACTIONS = {
  addStep: "Add step",
  askQuestion: "Ask question",
  extraDocument: "Ask for another document",
  review: "Send to manual review",
};

// Retry limits (PR-054). max = platform maximum, so retries are never unlimited.
export const RETRIES = {
  document: { label: "Document capture", max: 5 },
  face: { label: "Face capture", max: 5 },
  liveness: { label: "Liveness check", max: 5 },
  email: { label: "Email verification", max: 5 },
  phone: { label: "Phone verification", max: 5 },
  other: { label: "Other steps", max: 5 },
};

export const DEFAULT_RETRIES = { document: 3, face: 3, liveness: 3, email: 3, phone: 3, other: 2 };

// Session settings (PR-064, PR-065).
export const SESSION_LIMITS = {
  validityHours: { label: "Session valid for", min: 1, max: 168, unit: "hours" },
  maxAttempts: { label: "Maximum attempts", min: 1, max: 5, unit: "attempts" },
  abandonMinutes: { label: "Abandoned after no activity for", min: 15, max: 1440, unit: "minutes" },
};

export const DEFAULT_SESSION = { validityHours: 24, maxAttempts: 3, abandonMinutes: 60, resume: true };

// Sandbox test outcomes (PR-056).
export const TEST_OUTCOMES = {
  success: { label: "Successful verification", status: "approved" },
  failed: { label: "Failed verification", status: "rejected" },
  review: { label: "Manual review", status: "review" },
  expired: { label: "Expired session", status: "expired" },
  resubmission: { label: "Resubmission", status: "resubmission" },
  provider: { label: "Provider failure", status: "processing" },
};

// Questionnaire (PR-154 to PR-160).
export const QUESTION_TYPES = {
  short: "Short text",
  long: "Long text",
  number: "Number",
  date: "Date",
  dropdown: "Dropdown",
  choice: "Multiple choice",
  yesno: "Yes or no",
  checkboxes: "Checkboxes",
  declaration: "Declaration",
};

export const OPTION_TYPES = ["dropdown", "choice", "checkboxes"];

export const LANGUAGES = ["English", "Hindi", "Swahili", "Spanish", "French", "Haitian Creole"];

export const CONSENT_NOTICES = ["Privacy notice v2.1", "Privacy notice v2.0"];

// Proof of address (PR-166).
export const ADDRESS_DOCUMENTS = [
  "Electricity bill",
  "Water bill",
  "Gas bill",
  "Internet bill",
  "Telephone bill",
  "Bank statement",
  "Government address document",
];

// Fields OCR can read (PR-097). Only the ones the purpose needs should be collected.
export const OCR_FIELDS = [
  "Full name",
  "Date of birth",
  "Gender",
  "Nationality",
  "Document number",
  "Personal ID number",
  "Address",
  "Place of birth",
  "Issue date",
  "Expiry date",
  "Issuing authority",
  "Document type",
  "Issuing country",
  "MRZ data",
];

// Device and network signals (PR-149 to PR-151).
export const DEVICE_SIGNALS = [
  "VPN or proxy",
  "Tor network",
  "Hosting or data-centre IP",
  "Emulator",
  "Rooted or jailbroken device",
  "Virtual or manipulated camera",
  "Same device or network used by many sessions",
];

export const LIVENESS_ACTIONS = ["Blink", "Smile", "Turn head"];

// Video KYC (PR-453 to PR-456). Booking statuses are a PROPOSAL; the PRD doesn't name them.
export const BOOKING_STATUSES = {
  booked: { label: "Booked", tone: "brand" },
  inProgress: { label: "In progress", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  missed: { label: "Missed", tone: "warning" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export const AGENT_TYPES = { ai: "AI agent", human: "Your agent" };

// One-time codes for email and phone (PR-136, PR-137, PR-144). PROPOSAL: limits are demo values.
export const CODE_LIMITS = {
  codeExpiry: { label: "Code valid for", unit: "minutes", min: 2, max: 30 },
  resendWait: { label: "Wait before resending", unit: "seconds", min: 30, max: 300 },
  maxResends: { label: "Resends allowed", unit: "times", min: 1, max: 5 },
};

// What a step's settings must stay within. Checked live and before publishing.
export const STEP_LIMITS = {
  age: { minimumAge: { min: 13, max: 99 }, allowedGap: { min: 1, max: 15 } },
  address: { maxAgeMonths: { min: 1, max: 12 } },
};

// Customer-facing screens (PR-071 to PR-081). Completion states follow PR-080.
export const COMPLETION_STATES = {
  submitted: { label: "Submitted", title: "Thanks, we've got everything" },
  processing: { label: "Processing", title: "We're checking your details" },
  completed: { label: "Completed", title: "You're verified" },
  additional: { label: "More information needed", title: "We need a little more" },
  unsuccessful: { label: "Unsuccessful", title: "We couldn't verify you" },
};

// Text the platform always shows. Custom messages can't remove it (PR-288).
export const REQUIRED_SCREEN_TEXT = {
  submitted: "You can close this page. We'll let you know the result.",
  processing: "Don't close the app. This usually takes under a minute.",
  completed: "Your details are kept as described in the privacy notice you accepted.",
  additional: "Your earlier answers are saved.",
  unsuccessful: "You can ask us how your data was used and request a copy.",
};

export const DEFAULT_SCREENS = {
  welcome: {
    purpose: "We need to confirm who you are before we open your account.",
    instructions: "Have your ID with you and find a place with good light.",
    showTime: true,
  },
  languageChoice: true,
  infoReview: true,
  completion: {
    submitted: "",
    processing: "",
    completed: "Welcome aboard. You can go back to the app now.",
    additional: "Please follow the steps to send what's missing.",
    unsuccessful: "Please contact our support team if you think this is wrong.",
  },
  bookingPrompt: true,
  redirects: { success: "", failure: "" },
};

// Query names that would put personal data into a redirect URL (PR-290).
export const SENSITIVE_URL_KEYS = [
  "email",
  "phone",
  "mobile",
  "name",
  "dob",
  "birth",
  "address",
  "document",
  "passport",
  "aadhaar",
  "pan",
  "nin",
  "id_number",
  "token",
  "password",
];

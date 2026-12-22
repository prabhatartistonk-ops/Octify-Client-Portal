import { DEMO_USER } from "../../../lib/demoData";

// Demo data for Storage. Replaced by the API later. Credentials are never kept here, only their last characters.
const NOW = Date.now();
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(NOW - ms).toISOString();

export const DEMO_CONNECTION = {
  mode: "client",
  provider: "s3",
  bucket: "acme-octify-kyc",
  region: "ap-south-1 (Mumbai)",
  endpoint: "",
  auth: "role",
  roleArn: "arn:aws:iam::4821••••7719:role/OctifyStorageAccess",
  accessKeyLast4: null,
  path: "octify/{workspace}/{session}/",
  encryption: "kms",
  kmsKey: "arn:aws:kms:ap-south-1:4821••••7719:key/••••c2f1",
  categories: ["documents", "faces", "liveness", "address", "reports", "supporting"],
  activatedAt: ago(96 * DAY),
  lastTestAt: ago(96 * DAY),
};

// Storage is failing now, matching the Dashboard alert (PR-045).
export const DEMO_INCIDENTS = [
  {
    id: "inc_14",
    type: "permission",
    message: "AccessDenied when writing to acme-octify-kyc. The role's policy no longer allows s3:PutObject.",
    startedAt: ago(52 * MIN),
    resolvedAt: null,
    retries: 6,
    nextRetryAt: new Date(NOW + 8 * MIN).toISOString(),
    affected: 7,
    notified: ["Dashboard alert", "Notification to admins", "Webhook storage.connection_failed"],
  },
  {
    id: "inc_11",
    type: "network",
    message: "Timeouts reaching the bucket from Octify's Mumbai region.",
    startedAt: ago(19 * DAY),
    resolvedAt: ago(19 * DAY - 25 * MIN),
    retries: 4,
    affected: 2,
    notified: ["Dashboard alert", "Notification to admins", "Webhook storage.connection_failed"],
  },
  {
    id: "inc_7",
    type: "retrieval",
    message: "A report couldn't be read back for a reviewer. Retried and succeeded.",
    startedAt: ago(41 * DAY),
    resolvedAt: ago(41 * DAY - 3 * MIN),
    retries: 1,
    affected: 1,
    notified: ["Notification to admins"],
  },
];

export const DEMO_AFFECTED = [
  { session: "ses_8f2a10", step: "Identity document", state: "Paused", at: ago(50 * MIN) },
  { session: "ses_8f1f45", step: "Liveness recording", state: "Paused", at: ago(44 * MIN) },
  { session: "ses_8f21c0", step: "Verification report", state: "Can't be approved until stored", at: ago(38 * MIN) },
  { session: "ses_8f1d77", step: "Proof of address", state: "Paused", at: ago(30 * MIN) },
  { session: "ses_8f2b33", step: "Identity document", state: "Paused", at: ago(21 * MIN) },
  { session: "ses_8f2b51", step: "Facial image", state: "Paused", at: ago(12 * MIN) },
  { session: "ses_8f2b66", step: "Identity document", state: "Paused", at: ago(4 * MIN) },
];

export const DEMO_MIGRATIONS = [
  {
    id: "mig_2",
    from: "Octify-managed storage",
    to: "Amazon S3 · acme-octify-kyc",
    categories: ["documents", "faces", "liveness", "address", "reports", "supporting"],
    files: 48213,
    copied: 48213,
    status: "Completed",
    step: 6,
    requestedBy: DEMO_USER.id,
    approvedBy: "usr_neha",
    requestedAt: ago(98 * DAY),
    completedAt: ago(96 * DAY),
    sourceDeletedAt: ago(89 * DAY),
    note: "Source files were deleted 7 days after the integrity check passed.",
  },
];

export const DEMO_RETENTION = {
  documents: 60,
  faces: 24,
  liveness: 12,
  ocr: 60,
  results: 84,
  supporting: 36,
  operational: 36,
};

export const DEMO_LEGAL_HOLDS = [
  {
    id: "hold_1",
    subject: "CUST-10233",
    reason: "Court order, case 2026/118",
    placedAt: ago(30 * DAY),
    placedBy: DEMO_USER.id,
  },
];

export const DEMO_PENDING = [
  {
    id: "chg_3",
    area: "retention",
    summary: "Facial images: 24 months to 18 months",
    patch: { retention: { faces: 18 } },
    requestedBy: "usr_neha",
    requestedAt: ago(5 * HOUR),
    status: "Waiting",
  },
];

const log = (id, minutes, type, actor, text, ref = null) => ({ id, at: ago(minutes * MIN), type, actor, text, ref });

export const DEMO_STORAGE_LOGS = [
  log("sl_30", 4, "failure", "platform", "Upload failed: AccessDenied (retry 6 of 8)", "ses_8f2b66/document_front.jpg"),
  log("sl_29", 12, "failure", "platform", "Upload failed: AccessDenied (retry 5 of 8)", "ses_8f2b51/face.jpg"),
  log("sl_28", 31, "access", "usr_kavya", "Opened a document image during review", "ses_8f12b4/document_front.jpg"),
  log("sl_27", 52, "failure", "platform", "Storage failure started: permission denied on write"),
  log(
    "sl_26",
    58,
    "credential",
    "usr_arjun",
    "Changed the role's permissions in AWS (reported by your account's audit trail)",
  ),
  log("sl_25", 75, "upload", "platform", "Stored 4 files", "ses_8f2a10/…"),
  log("sl_24", 140, "access", "usr_kavya", "Opened a liveness recording during review", "ses_8f16e9/liveness.mp4"),
  log("sl_23", 300, "upload", "platform", "Stored 6 files", "ses_8f1a02/…"),
  log("sl_22", 24 * 60, "deletion", "platform", "Retention: deleted 312 facial images older than 24 months"),
  log("sl_21", 2 * 24 * 60, "deletion", DEMO_USER.id, "Deletion request DR-1042 completed", "CUST-10388"),
  log("sl_20", 5 * 24 * 60, "access", DEMO_USER.id, "Downloaded a verification report", "ses_8f0f30/report.pdf"),
  log("sl_19", 19 * 24 * 60, "failure", "platform", "Storage failure resolved after 25 minutes (network)"),
  log("sl_18", 89 * 24 * 60, "migration", "platform", "Migration mig_2: source files deleted after validation"),
  log("sl_17", 96 * 24 * 60, "migration", "platform", "Migration mig_2 completed: 48,213 files checked"),
  log(
    "sl_16",
    96 * 24 * 60,
    "connection",
    DEMO_USER.id,
    "Activated Amazon S3 · acme-octify-kyc after all 6 checks passed",
  ),
  log("sl_15", 96 * 24 * 60 + 5, "credential", DEMO_USER.id, "Set up delegated role OctifyStorageAccess"),
];

export const DEMO_DATA_REQUESTS = [
  {
    id: "DR-1047",
    type: "deletion",
    subject: "CUST-10461",
    data: ["Facial images", "Liveness recordings"],
    reason: "Customer withdrew consent",
    requestedBy: "usr_kavya",
    requestedAt: ago(3 * HOUR),
    approval: { needed: true, by: null, at: null },
    status: "Waiting for approval",
    completedAt: null,
    exceptions: [],
  },
  {
    id: "DR-1045",
    type: "export",
    subject: "Workspace: Loan Applications",
    data: ["Verification results"],
    reason: "Quarterly audit for the regulator",
    requestedBy: DEMO_USER.id,
    requestedAt: ago(26 * HOUR),
    approval: { needed: false },
    status: "Processing",
    completedAt: null,
    exceptions: [],
    delivery: "Secure download link for the requester only, valid 7 days",
  },
  {
    id: "DR-1044",
    type: "access",
    subject: "CUST-10402",
    data: ["Identity documents", "Verification results", "Contact details"],
    reason: "Customer asked for a copy of their data",
    requestedBy: "usr_neha",
    requestedAt: ago(4 * DAY),
    approval: { needed: false },
    status: "Completed",
    completedAt: ago(3 * DAY),
    exceptions: [],
    delivery: "Sent through the customer's secure portal",
  },
  {
    id: "DR-1043",
    type: "correction",
    subject: "ses_8f0f30",
    data: ["OCR information"],
    reason: "Date of birth read as 1994-08-03, document says 1994-03-08",
    requestedBy: "usr_kavya",
    requestedAt: ago(6 * DAY),
    approval: { needed: false },
    status: "Completed",
    completedAt: ago(6 * DAY - HOUR),
    exceptions: [],
    note: "Original value kept in history",
  },
  {
    id: "DR-1042",
    type: "deletion",
    subject: "CUST-10388",
    data: ["Identity documents", "Facial images", "OCR information", "Verification results"],
    reason: "Account closed; customer asked for deletion",
    requestedBy: DEMO_USER.id,
    requestedAt: ago(3 * DAY),
    approval: { needed: true, by: "usr_neha", at: ago(2 * DAY + 4 * HOUR) },
    status: "Completed with exceptions",
    completedAt: ago(2 * DAY),
    exceptions: ["Verification results kept: legal retention of 5 years applies until 2031"],
  },
  {
    id: "DR-1038",
    type: "deletion",
    subject: "CUST-10233",
    data: ["Identity documents"],
    reason: "Customer request",
    requestedBy: "usr_neha",
    requestedAt: ago(12 * DAY),
    approval: { needed: true, by: DEMO_USER.id, at: ago(11 * DAY) },
    status: "Rejected",
    completedAt: ago(11 * DAY),
    exceptions: ["Under legal hold (court order, case 2026/118)"],
  },
];

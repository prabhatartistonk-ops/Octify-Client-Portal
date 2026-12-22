/*
  Storage and data retention (screen guide 11, PR-265 to PR-286, PR-442). Values marked PROPOSAL aren't fixed
  by the PRD and need team confirmation.
*/

// Client-owned providers (PR-267). They may arrive in different releases. PROPOSAL: which are ready first.
export const PROVIDERS = {
  s3: { label: "Amazon S3", container: "Bucket", available: true, endpoint: false },
  compatible: { label: "Other S3-compatible", container: "Bucket", available: true, endpoint: true },
  minio: { label: "MinIO", container: "Bucket", available: true, endpoint: true },
  azure: { label: "Azure Blob Storage", container: "Container", available: false, endpoint: false },
  gcs: { label: "Google Cloud Storage", container: "Bucket", available: false, endpoint: false },
};

export const REGIONS = [
  "ap-south-1 (Mumbai)",
  "ap-southeast-1 (Singapore)",
  "eu-west-1 (Ireland)",
  "us-east-1 (N. Virginia)",
  "af-south-1 (Cape Town)",
];

// Short-lived or delegated credentials are preferred (PR-269).
export const AUTH_METHODS = {
  role: {
    label: "Delegated role (recommended)",
    text: "Octify assumes a role in your account and gets short-lived credentials.",
  },
  keys: { label: "Access key and secret", text: "Long-lived keys. Stored encrypted and never shown again." },
};

export const ENCRYPTION = {
  kms: "Your key in your key management service",
  provider: "Provider-managed keys",
};

// What can go to client storage (PR-271).
export const DATA_CATEGORIES = [
  { id: "documents", label: "Identity document images" },
  { id: "faces", label: "Facial images" },
  { id: "liveness", label: "Liveness recordings, where required" },
  { id: "address", label: "Proof-of-address documents" },
  { id: "ocr", label: "OCR data" },
  { id: "reports", label: "Verification reports" },
  { id: "supporting", label: "Supporting documents" },
];

// Always kept on Octify's platform, whatever the storage option (PR-272).
export const ALWAYS_ON_OCTIFY = [
  "Session IDs",
  "Statuses",
  "Workflow references",
  "References to stored files",
  "Billing records",
  "Audit records",
  "Operational metadata",
];

// Checks run before a connection goes live, with non-sensitive test files (PR-270).
export const CONNECTION_TESTS = [
  { id: "auth", label: "Authentication" },
  { id: "write", label: "Write a test file" },
  { id: "read", label: "Read it back" },
  { id: "delete", label: "Delete it (needed for retention)" },
  { id: "region", label: "Region matches" },
  { id: "encryption", label: "Encryption is on" },
];

// Failure types the platform detects (PR-274).
export const FAILURE_TYPES = {
  auth: "Authentication failed",
  permission: "Permission denied",
  network: "Network error",
  unavailable: "Storage unavailable",
  config: "Invalid configuration",
  upload: "Upload failed",
  retrieval: "Retrieval failed",
};

export const LOG_TYPES = {
  connection: "Connection change",
  credential: "Credential change",
  access: "File access",
  upload: "File upload",
  deletion: "File deletion",
  migration: "Migration",
  failure: "Storage failure",
};

export const MIGRATION_STEPS = [
  "Source checked",
  "Destination checked",
  "Authorised",
  "Copying files",
  "Integrity check",
  "Completion confirmed",
];

// Retention per data type (PR-279). PROPOSAL: minimum and maximum months; real limits depend on law and contract.
export const RETENTION = [
  { id: "documents", label: "Identity documents", min: 6, max: 120 },
  { id: "faces", label: "Facial images", min: 1, max: 60 },
  { id: "liveness", label: "Liveness recordings", min: 1, max: 24 },
  { id: "ocr", label: "OCR information", min: 6, max: 120 },
  {
    id: "results",
    label: "Verification results",
    min: 60,
    max: 120,
    legal: "Kept at least 5 years under KYC record-keeping rules",
  },
  { id: "supporting", label: "Supporting documents", min: 6, max: 120 },
  { id: "operational", label: "Operational records", min: 12, max: 84 },
];

// Data requests (PR-281 to PR-285).
export const REQUEST_TYPES = {
  deletion: { label: "Deletion", text: "Delete a customer's information where allowed" },
  access: { label: "Access", text: "Give a customer a copy of the information held about them" },
  correction: { label: "Correction", text: "Fix wrong information; the history is kept" },
  export: { label: "Export", text: "Export data with secure, restricted delivery" },
};

export const REQUEST_STATUSES = {
  "Waiting for approval": "warning",
  Processing: "brand",
  Completed: "success",
  "Completed with exceptions": "info",
  Rejected: "danger",
};

export const REQUEST_DATA = [
  "Identity documents",
  "Facial images",
  "Liveness recordings",
  "OCR information",
  "Verification results",
  "Supporting documents",
  "Contact details",
];

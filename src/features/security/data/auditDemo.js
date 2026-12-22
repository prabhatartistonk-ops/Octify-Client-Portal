const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

/*
  Audit records (PR-397, PR-398) for the last 30 days. Before and after values are only kept where they're
  allowed; secrets never appear (PR-399), they show as "hidden".
*/
const TEMPLATES = [
  { type: "login", actor: ["user", "usr_kavya"], resource: "Portal sign-in", result: "Success" },
  { type: "login", actor: ["user", "usr_neha"], resource: "Portal sign-in", result: "Success" },
  {
    type: "login",
    actor: ["user", "usr_prabhat"],
    resource: "Portal sign-in",
    result: "Failed",
    note: "Wrong password",
  },
  { type: "login", actor: ["user", "usr_rahul"], resource: "Portal sign-in", result: "Success" },
  {
    type: "decision",
    actor: ["user", "usr_kavya"],
    resource: "Session ses_8f12b4",
    before: "Manual review",
    after: "Approved",
    ws: "ws_savings",
  },
  {
    type: "decision",
    actor: ["service", "Octify decision engine"],
    resource: "Session ses_8f1d77",
    before: "Processing",
    after: "Approved",
    ws: "ws_savings",
  },
  {
    type: "decision",
    actor: ["user", "usr_meera"],
    resource: "Session ses_8f0f30",
    before: "Manual review",
    after: "Rejected",
    ws: "ws_loans",
  },
  { type: "document", actor: ["user", "usr_kavya"], resource: "ses_8f12b4 / document_front.jpg", ws: "ws_savings" },
  { type: "document", actor: ["user", "usr_meera"], resource: "ses_8f0f30 / face.jpg", ws: "ws_loans" },
  {
    type: "document",
    actor: ["user", "usr_arjun"],
    resource: "ses_8f2a10 / document_front.jpg",
    ws: "ws_cards",
    result: "Denied",
    note: "No permission to view identity documents",
  },
  {
    type: "workflow",
    actor: ["user", "usr_neha"],
    resource: "Workflow Loan applicant KYC",
    before: "Version 1",
    after: "Version 2 published",
    ws: "ws_loans",
  },
  {
    type: "workflow",
    actor: ["user", "usr_arjun"],
    resource: "Workflow Card applicant KYC",
    before: "Face match threshold 80",
    after: "Face match threshold 85",
    ws: "ws_cards",
  },
  {
    type: "apiKey",
    actor: ["user", "usr_arjun"],
    resource: "API key ending 7Kq2",
    before: "Secret hidden",
    after: "Secret hidden (rotated)",
    ws: "ws_savings",
  },
  {
    type: "apiKey",
    actor: ["user", "usr_arjun"],
    resource: "API key ending Lm09",
    after: "Created, sandbox",
    ws: "ws_cards",
  },
  {
    type: "apiKey",
    actor: ["user", "usr_prabhat"],
    resource: "API key ending Qp41",
    before: "Active",
    after: "Revoked",
    ws: "ws_loans",
  },
  {
    type: "webhook",
    actor: ["user", "usr_arjun"],
    resource: "Webhook Core banking",
    before: "8 events",
    after: "10 events",
    ws: "ws_savings",
  },
  {
    type: "webhook",
    actor: ["service", "Octify webhooks"],
    resource: "Webhook Partner app",
    before: "Active",
    after: "Disabled after repeated 410 errors",
    ws: "ws_cards",
  },
  {
    type: "export",
    actor: ["user", "usr_vikram"],
    resource: "Export of 1,820 approved sessions",
    after: "Approved by Neha Sharma",
    ws: "ws_savings",
  },
  {
    type: "export",
    actor: ["user", "usr_meera"],
    resource: "Export of 214 rejected sessions",
    result: "Denied",
    note: "Waiting for a second approval",
    ws: "ws_savings",
  },
  {
    type: "deletion",
    actor: ["user", "usr_neha"],
    resource: "Data request DR-1041 (deletion)",
    before: "Received",
    after: "Completed",
    ws: "ws_loans",
  },
  {
    type: "storage",
    actor: ["user", "usr_neha"],
    resource: "Retention for facial images",
    before: "24 months",
    after: "18 months (waiting for approval)",
  },
  {
    type: "storage",
    actor: ["service", "Octify storage"],
    resource: "Bucket acme-octify-kyc",
    after: "Upload refused: AccessDenied",
    result: "Failed",
  },
  {
    type: "permission",
    actor: ["user", "usr_prabhat"],
    resource: "Member Rahul Verma",
    before: "Finance",
    after: "Read Only",
  },
  {
    type: "permission",
    actor: ["user", "usr_rahul"],
    resource: "Member Rahul Verma",
    before: "Finance",
    after: "Manage API keys",
    result: "Denied",
    note: "Rejected by Prabhat Kumar",
  },
  {
    type: "account",
    actor: ["user", "usr_prabhat"],
    resource: "Company profile",
    before: "Website http://",
    after: "Website https://",
  },
  {
    type: "account",
    actor: ["user", "usr_rahul"],
    resource: "Own profile",
    before: "Phone hidden",
    after: "Phone hidden (changed)",
  },
  {
    type: "financial",
    actor: ["service", "Octify finance"],
    resource: "Wallet adjustment txn_50190",
    after: "+$15.00 credit for a provider outage",
  },
  {
    type: "financial",
    actor: ["user", "usr_rahul"],
    resource: "Wallet spending limit",
    before: "$4,000.00 / month",
    after: "$6,000.00 / month (waiting for approval)",
  },
  {
    type: "admin",
    actor: ["user", "usr_prabhat"],
    resource: "Organisation security",
    before: "Two-factor optional",
    after: "Two-factor required",
  },
  {
    type: "admin",
    actor: ["api", "API key ending 7Kq2"],
    resource: "Session ses_8f2b66",
    after: "Created",
    ws: "ws_savings",
  },
];

const WORKSPACES = ["ws_savings", "ws_loans", "ws_cards"];

export function buildAuditEvents(now) {
  let seed = 41;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 160 }, (_, index) => {
    const template = TEMPLATES[Math.floor(random() * TEMPLATES.length)];
    const at = now - Math.round(Math.pow(random(), 1.4) * 30 * DAY) - index * 7 * MIN;
    return {
      id: `AUD-${(918400 - index * 7).toString()}`,
      type: template.type,
      actorKind: template.actor[0],
      actor: template.actor[1],
      company: "Acme Bank",
      workspace: template.ws ?? (template.type === "login" ? null : WORKSPACES[Math.floor(random() * 3)]),
      resource: template.resource,
      before: template.before ?? null,
      after: template.after ?? null,
      at: new Date(at).toISOString(),
      requestId: `req_${Math.floor(random() * 0xffffffff)
        .toString(16)
        .padStart(8, "0")}`,
      result: template.result ?? "Success",
      note: template.note ?? null,
    };
  }).sort((a, b) => new Date(b.at) - new Date(a.at));
}

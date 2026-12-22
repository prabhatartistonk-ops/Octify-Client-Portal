// Notification centre (screen guide 14.4, PR-331 to PR-336).

const ALL = ["Admin", "Manager", "Developer", "Reviewer", "Finance", "Read Only"];

/*
  Categories (PR-332), who receives them, and the channels each can use (PR-333, PR-334).
  Security alerts and legal account notices are mandatory: in-app and email can't be turned off.
  PROPOSAL: which roles get each category and which channels apply.
*/
export const CATEGORIES = {
  verification: {
    label: "Verification updates",
    roles: ["Admin", "Manager", "Reviewer", "Read Only"],
    channels: ["inApp", "email", "webhook"],
  },
  review: { label: "Review assignments", roles: ["Admin", "Manager", "Reviewer"], channels: ["inApp", "email"] },
  billing: { label: "Billing alerts", roles: ["Admin", "Manager", "Finance"], channels: ["inApp", "email"] },
  wallet: { label: "Wallet alerts", roles: ["Admin", "Finance"], channels: ["inApp", "email", "sms", "webhook"] },
  integration: { label: "Integration failures", roles: ["Admin", "Developer"], channels: ["inApp", "email", "sms"] },
  storage: {
    label: "Storage failures",
    roles: ["Admin", "Manager", "Developer"],
    channels: ["inApp", "email", "sms", "webhook"],
  },
  security: { label: "Security alerts", roles: ALL, channels: ["inApp", "email", "sms"], mandatory: true },
  account: { label: "Account updates", roles: ALL, channels: ["inApp", "email"], mandatory: true },
  announcement: { label: "Platform announcements", roles: ALL, channels: ["inApp", "email"] },
  maintenance: { label: "Maintenance", roles: ALL, channels: ["inApp", "email", "sms"] },
};

export const CHANNELS = {
  inApp: "In the portal",
  email: "Email",
  sms: "SMS",
  webhook: "Webhook",
};

export const DELIVERY_STATUSES = { Delivered: "success", Retrying: "warning", Failed: "danger" };

// Failed email and SMS deliveries are tried again (PR-336). PROPOSAL: 5 tries, doubling from 1 minute.
export const DELIVERY_RETRIES = 5;

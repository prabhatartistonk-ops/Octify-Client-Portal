import { COMPLETION_STATES, LANGUAGES, REQUIRED_SCREEN_TEXT } from "../../workflows/data/workflowsConfig";

// Branding (screen guide 13.7, PR-287 to PR-292).

export { COMPLETION_STATES, LANGUAGES, REQUIRED_SCREEN_TEXT };

export const LOGO_TYPES = ["image/png", "image/svg+xml", "image/jpeg"];
export const LOGO_MAX_BYTES = 500 * 1024;

export const LIMITS = { welcomeTitle: 60, welcomeMessage: 200, completion: 160, cancelled: 160 };

// Contrast needed (WCAG AA) for button text and for links on white (PR-292).
export const MIN_CONTRAST = 4.5;

// Text the platform always shows on the welcome and cancelled screens, whatever the branding (PR-288).
export const REQUIRED_WELCOME_TEXT =
  "By continuing you agree to how your data is used, as described in the privacy notice.";
export const REQUIRED_CANCELLED_TEXT = "Nothing you shared was used. You can start again from the link you were sent.";

// Where the custom domain must point. PROPOSAL: final hostnames come from the platform team.
export const DOMAIN_TARGET = "verify.octify.io";
// PROPOSAL: custom domains on Growth and higher plans.
export const DOMAIN_ELIGIBLE = true;

export const DOMAIN_STATUSES = {
  pending: { label: "Waiting for DNS records", tone: "warning" },
  ownership: { label: "Ownership confirmed, securing the connection", tone: "info" },
  ready: { label: "Ready to switch on", tone: "info" },
  active: { label: "Active", tone: "success" },
};

export const PREVIEW_SCREENS = [
  { value: "welcome", label: "Welcome" },
  { value: "capture", label: "Document photo" },
  ...Object.entries(COMPLETION_STATES).map(([value, item]) => ({ value, label: item.label })),
  { value: "cancelled", label: "Cancelled" },
];

// Field names shown in the publish summary.
export const FIELD_LABELS = {
  logo: "Logo",
  primary: "Primary colour",
  secondary: "Secondary colour",
  welcomeTitle: "Welcome title",
  welcomeMessage: "Welcome message",
  completion: "Completion messages",
  cancelled: "Cancellation message",
  languages: "Supported languages",
  defaultLanguage: "Default language",
  redirects: "Redirect addresses",
};

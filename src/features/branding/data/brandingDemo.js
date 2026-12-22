import { DEMO_DOMAIN } from "../../../lib/demoData";

const DAY = 24 * 60 * 60 * 1000;
const ago = (ms) => new Date(Date.now() - ms).toISOString();

// A plain wordmark standing in for the company's uploaded logo.
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="64" viewBox="0 0 240 64"><rect x="4" y="12" width="40" height="40" rx="10" fill="#1d4ed8"/><path d="M14 42 24 20l10 22" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><text x="56" y="43" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#0f172a">Acme Bank</text></svg>`;

const DEMO_LOGO = {
  name: "acme-bank-logo.svg",
  dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`,
};

const PUBLISHED = {
  logo: DEMO_LOGO,
  primary: "#1d4ed8",
  secondary: "#0f766e",
  welcomeTitle: "Let's confirm it's you",
  welcomeMessage: "To open your Acme Bank account we need a photo of your ID and a quick selfie.",
  completion: {
    submitted: "Thank you. Our team will look at your details shortly.",
    processing: "",
    completed: "Welcome to Acme Bank. Your account is being set up.",
    additional: "",
    unsuccessful: "Please visit any Acme Bank branch with your ID and we'll help you there.",
  },
  cancelled: "You stopped before finishing. Come back any time from the link in your message.",
  languages: ["English", "Hindi"],
  defaultLanguage: "English",
  redirects: {
    completion: `https://${DEMO_DOMAIN}/onboarding/done`,
    cancellation: `https://${DEMO_DOMAIN}/onboarding`,
  },
};

export const DEMO_BRANDING = {
  published: PUBLISHED,
  // The draft has one change waiting, so the publish flow can be seen.
  draft: {
    ...PUBLISHED,
    welcomeMessage:
      "To open your Acme Bank account we need a photo of your ID and a quick selfie. It takes about 3 minutes.",
  },
  versions: [
    { version: 3, publishedAt: ago(4 * DAY), publishedBy: "usr_neha", changes: ["Completion messages"] },
    {
      version: 2,
      publishedAt: ago(38 * DAY),
      publishedBy: "usr_prabhat",
      changes: ["Primary colour", "Supported languages"],
    },
    { version: 1, publishedAt: ago(150 * DAY), publishedBy: "usr_prabhat", changes: ["First branding"] },
  ],
  domain: {
    host: `verify.${DEMO_DOMAIN}`,
    status: "pending",
    addedAt: ago(1 * DAY),
    addedBy: "usr_prabhat",
    token: "octify-verify=7f3a91c2e0b4",
  },
};

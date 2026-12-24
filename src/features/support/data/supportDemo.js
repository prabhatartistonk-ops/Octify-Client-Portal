const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(Date.now() - ms).toISOString();

const me = (ms, text, files = []) => ({ id: `m_${ms}`, from: "customer", by: "usr_prabhat", at: ago(ms), text, files });
const them = (ms, by, text, files = []) => ({ id: `m_${ms}_s`, from: "support", by, at: ago(ms), text, files });

/*
  Tickets raised by Acme Bank (PR-337, PR-339, PR-340). Only messages meant for the client are here; Octify
  support's internal notes never reach the portal (PR-342).
*/
export const DEMO_TICKETS = [
  {
    id: "TCK-1052",
    subject: "Webhook deliveries to core banking failing with 503",
    category: "webhook",
    priority: "High",
    status: "Waiting for Customer",
    workspace: "ws_savings",
    requestedBy: "usr_arjun",
    createdAt: ago(5 * HOUR),
    updatedAt: ago(1 * HOUR),
    agent: "Daniel (Octify support)",
    messages: [
      {
        ...me(
          5 * HOUR,
          "Since this morning our core banking endpoint gets 503s for verification.completed events. Octify is retrying, but can you confirm nothing is wrong on your side?",
          [
            { name: "webhook-503-deliveries.png", size: 212000 },
            { name: "load-balancer-log.txt", size: 18400 },
          ],
        ),
        by: "usr_arjun",
      },
      them(
        3 * HOUR,
        "Daniel (Octify support)",
        "Thanks Arjun. Our delivery logs show your endpoint answering 503 within 40 ms, which usually means a load balancer is refusing the call before your app sees it. Could you check whether hooks.acmebank.example had a deployment or certificate change today?",
      ),
      them(
        1 * HOUR,
        "Daniel (Octify support)",
        "Following up: deliveries will keep retrying for 24 hours. Once your endpoint is back, you can replay any that failed from Developer Tools > Webhooks.",
      ),
    ],
  },
  {
    id: "TCK-1049",
    subject: "Aadhaar back side not being detected",
    category: "verification",
    priority: "Normal",
    status: "In Progress",
    workspace: "ws_savings",
    requestedBy: "usr_kavya",
    createdAt: ago(2 * DAY),
    updatedAt: ago(6 * HOUR),
    agent: "Priya (Octify support)",
    messages: [
      {
        ...me(
          2 * DAY,
          "Several customers say the camera won't capture the back of the 2019 Aadhaar layout. Session examples: ses_8f0d11, ses_8f0f30.",
          [
            { name: "camera-error.png", size: 184000 },
            { name: "aadhaar-back-capture.jpg", size: 236000 },
          ],
        ),
        by: "usr_kavya",
      },
      them(
        1 * DAY,
        "Priya (Octify support)",
        "Thank you for the session IDs, that's all we need. We reproduced it with low light on older Android phones. A fix is being tested; we'll update this ticket when it's live.",
      ),
    ],
  },
  {
    id: "TCK-1046",
    subject: "Invoice INV-2026-0108 shows GST on promotional credit",
    category: "billing",
    priority: "Normal",
    status: "Resolved",
    workspace: null,
    requestedBy: "usr_rahul",
    createdAt: ago(6 * DAY),
    updatedAt: ago(4 * DAY),
    resolvedAt: ago(4 * DAY),
    agent: "Meghna (Octify billing)",
    messages: [
      { ...me(6 * DAY, "GST was charged on the $25 welcome credit. It shouldn't be taxable."), by: "usr_rahul" },
      them(
        5 * DAY,
        "Meghna (Octify billing)",
        "You're right, sorry about that. We've issued credit note CN-2026-0031 for the GST amount. It will show on your next invoice.",
      ),
    ],
  },
  {
    id: "TCK-1041",
    subject: "How do we rotate the S3 role without downtime?",
    category: "storage",
    priority: "Low",
    status: "Closed",
    workspace: null,
    requestedBy: "usr_prabhat",
    createdAt: ago(25 * DAY),
    updatedAt: ago(10 * DAY),
    resolvedAt: ago(24 * DAY),
    agent: "Daniel (Octify support)",
    messages: [
      me(25 * DAY, "We want to rotate the IAM role Octify uses for our bucket. What's the safe order?"),
      them(
        24 * DAY,
        "Daniel (Octify support)",
        "Create the new role first, add it under Storage > Connection, run the connection test, then remove the old role in AWS. Uploads keep working throughout because Octify switches only after the test passes.",
      ),
    ],
  },
  {
    id: "TCK-1038",
    subject: "Need SSO with Microsoft Entra ID",
    category: "account",
    priority: "Normal",
    status: "Assigned",
    workspace: null,
    requestedBy: "usr_prabhat",
    createdAt: ago(1 * DAY),
    updatedAt: ago(20 * HOUR),
    agent: "Sam (Octify onboarding)",
    messages: [
      me(1 * DAY, "We'd like to set up single sign-on with Entra ID. Is there a guide for the SAML settings?"),
    ],
  },
  {
    id: "TCK-1035",
    subject: "SDK camera permission prompt in WebView",
    category: "sdk",
    priority: "High",
    status: "Reopened",
    workspace: "ws_cards",
    requestedBy: "usr_arjun",
    createdAt: ago(9 * DAY),
    updatedAt: ago(2 * DAY),
    agent: "Daniel (Octify support)",
    messages: [
      { ...me(9 * DAY, "In our Android app the camera never opens inside the WebView."), by: "usr_arjun" },
      them(
        8 * DAY,
        "Daniel (Octify support)",
        "The WebView needs onPermissionRequest handled. Version 3.4 of the Android SDK does this for you. Could you upgrade?",
      ),
      {
        ...me(2 * DAY, "We upgraded to 3.4 and it works on Android 14, but still fails on Android 11 devices."),
        by: "usr_arjun",
      },
    ],
  },
  {
    id: "TCK-1031",
    subject: "Question about data residency for Tanzania customers",
    category: "security",
    priority: "Low",
    status: "Open",
    workspace: "ws_loans",
    requestedBy: "usr_neha",
    createdAt: ago(3 * HOUR),
    updatedAt: ago(3 * HOUR),
    agent: null,
    messages: [
      {
        ...me(
          3 * HOUR,
          "Where are documents from Tanzanian customers processed, and can we keep them in our Mumbai bucket?",
        ),
        by: "usr_neha",
      },
    ],
  },
];

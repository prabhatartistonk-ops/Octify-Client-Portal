/*
  Knowledge base (PR-344). Each body is a list of blocks: { p }, { steps: [] } or { tip }.
  Written for the UI phase; the support team owns the final articles.
*/
export const ARTICLES = [
  {
    id: "first-verification",
    category: "setup",
    title: "Run your first verification",
    summary: "From a new account to a finished test session in sandbox.",
    minutes: 4,
    body: [
      {
        p: "Sandbox lets you try every check with test documents. Nothing is charged and no real customer data is used.",
      },
      {
        steps: [
          "Finish the company details in Onboarding.",
          "Open Workflows and publish the starter workflow.",
          "Go to Verifications and choose New session.",
          "Open the link on your phone and use a test document from Developer Tools > Sandbox.",
        ],
      },
      { tip: "Production opens once onboarding is approved. Your sandbox workflows can be copied across." },
    ],
  },
  {
    id: "invite-team",
    category: "setup",
    title: "Invite your team and pick roles",
    summary: "Give each person only the access their job needs.",
    minutes: 3,
    body: [
      {
        p: "Admins invite people from Team Management. Each invitation has a role, the workspaces the person can reach, and an expiry.",
      },
      {
        steps: [
          "Open Team Management > Members and choose Invite.",
          "Enter the work email and pick a role.",
          "Tick the workspaces they work in.",
          "Send. They set up their account from the email.",
        ],
      },
      { tip: "Reviewers don't see identity documents unless their role allows it. Check Roles & permissions." },
    ],
  },
  {
    id: "workflow-basics",
    category: "workflows",
    title: "Build a verification workflow",
    summary: "Choose the steps, countries and decision rules for a customer journey.",
    minutes: 6,
    body: [
      {
        p: "A workflow decides what a customer is asked for and how a decision is made. Each change creates a draft you can test before publishing.",
      },
      {
        steps: [
          "Create a workflow and name it after the journey, like Savings account opening.",
          "Add steps: document, selfie, liveness and any extra checks.",
          "Pick the countries and documents you accept.",
          "Set thresholds and what happens when a check fails.",
          "Test with sandbox documents, then publish.",
        ],
      },
      { tip: "Sessions already started keep the version they began with." },
    ],
  },
  {
    id: "manual-review",
    category: "workflows",
    title: "When sessions go to manual review",
    summary: "Why a session lands in the review queue and how to decide it.",
    minutes: 4,
    body: [
      {
        p: "Sessions go to manual review when a score is close to a threshold, a fraud rule asks for it, or a check couldn't finish.",
      },
      {
        steps: [
          "Open Manual Review & KYB and pick the oldest session.",
          "Compare the document, selfie and extracted details.",
          "Approve, reject or ask the customer to send something again, with a reason.",
        ],
      },
    ],
  },
  {
    id: "api-keys",
    category: "integrations",
    title: "Create and rotate API keys",
    summary: "Keys per system, per workspace, with only the permissions they need.",
    minutes: 3,
    body: [
      {
        p: "Each system that calls Octify should have its own key. The secret is shown once, so store it in your secrets manager straight away.",
      },
      {
        steps: [
          "Open Developer Tools > API keys and choose Create key.",
          "Pick the workspace, environment and permissions.",
          "Copy the secret into your secrets manager.",
          "To rotate, create the new secret, deploy it, then end the old one.",
        ],
      },
      { tip: "Never put a key in a mobile app or web page. Call Octify from your server." },
    ],
  },
  {
    id: "webhooks",
    category: "integrations",
    title: "Receive results with webhooks",
    summary: "Get told when a session finishes, and check each call is really from Octify.",
    minutes: 5,
    body: [
      {
        p: "Webhooks send events like verification.completed to your server. Each call is signed with your endpoint's secret.",
      },
      {
        steps: [
          "Add an endpoint in Developer Tools > Webhooks.",
          "Pick the events you need.",
          "Check the signature header on every call.",
          "Answer with HTTP 2xx within 10 seconds.",
        ],
      },
      { tip: "Failed deliveries are retried 8 times over about a day, and can be replayed afterwards." },
    ],
  },
  {
    id: "sdk-webview",
    category: "integrations",
    title: "Use the mobile SDKs and WebViews",
    summary: "Camera permissions and versions for Android, iOS and in-app browsers.",
    minutes: 4,
    body: [
      {
        p: "The camera needs permission from both the phone and your app. In a WebView your app must pass the permission request through.",
      },
      {
        steps: [
          "Use the latest SDK version from Developer Tools > SDKs.",
          "Add the camera permission to your app's manifest or Info.plist.",
          "In a WebView, handle the permission request and allow the camera.",
        ],
      },
    ],
  },
  {
    id: "wallet",
    category: "billing",
    title: "How the prepaid wallet works",
    summary: "Top-ups, holds, low-balance alerts and what happens at zero.",
    minutes: 3,
    body: [
      {
        p: "Each chargeable check is paid from your wallet. Funds are held when a session starts and released if it isn't used.",
      },
      {
        steps: [
          "Add funds from Wallet & Billing.",
          "Set a low-balance alert so you're told in time.",
          "Turn on automatic top-up if you don't want sessions to pause.",
        ],
      },
      { tip: "Bank transfers are added once the bank confirms them, usually within a business day." },
    ],
  },
  {
    id: "invoices",
    category: "billing",
    title: "Read your invoice",
    summary: "What each line means and how tax is shown.",
    minutes: 2,
    body: [
      {
        p: "Invoices list your plan fee and checks over the included amount, by service. Tax is shown separately. Credit notes appear on the next invoice.",
      },
    ],
  },
  {
    id: "own-storage",
    category: "storage",
    title: "Connect your own storage",
    summary: "Keep verification files in your own S3-compatible bucket.",
    minutes: 6,
    body: [
      {
        p: "With your own storage, documents and images are written to your bucket. Octify keeps only what it needs to run the checks.",
      },
      {
        steps: [
          "Create a bucket in the region you need.",
          "Create a role Octify can use, with write and read access to that bucket only.",
          "Enter the details in Storage > Connection and run the connection test.",
          "Ask a second person to approve the change.",
        ],
      },
      { tip: "If Octify can't write to your bucket, sessions pause and you're alerted. Nothing is lost." },
    ],
  },
  {
    id: "storage-errors",
    category: "errors",
    title: "Storage says AccessDenied",
    summary: "Uploads are refused by your bucket. Usually a changed role or policy.",
    minutes: 2,
    body: [
      {
        p: "AccessDenied means your cloud account refused Octify's request. Someone usually changed the role or the bucket policy.",
      },
      {
        steps: [
          "Check recent changes to the role in your cloud account.",
          "Make sure the role still allows writing to the bucket.",
          "Run Check again in Storage > Health. Paused sessions continue once it passes.",
        ],
      },
    ],
  },
  {
    id: "webhook-errors",
    category: "errors",
    title: "Webhooks failing with 4xx or 5xx",
    summary: "What each error means and when Octify stops retrying.",
    minutes: 3,
    body: [
      {
        p: "5xx and timeouts are retried. 410 Gone stops deliveries to that endpoint. Other 4xx answers are not retried, because the same call would fail again.",
      },
      {
        steps: ["Open the failed delivery to see the response.", "Fix your endpoint.", "Replay the failed deliveries."],
      },
    ],
  },
  {
    id: "document-errors",
    category: "errors",
    title: "Customers can't capture their document",
    summary: "Light, glare, camera access and old phones.",
    minutes: 3,
    body: [
      { p: "Most capture problems come from low light, glare on laminated cards or the camera being blocked." },
      {
        steps: [
          "Ask the customer to use daylight and a dark, flat surface.",
          "Check the browser has camera access.",
          "If it still fails, they can upload a photo where your workflow allows it.",
        ],
      },
    ],
  },
  {
    id: "browsers",
    category: "setup",
    title: "Supported browsers and devices",
    summary: "Where the portal and the customer screens are tested.",
    minutes: 2,
    body: [
      {
        p: "The portal works on the latest two versions of Chrome, Edge, Firefox and Safari, on computers, tablets and phones. Older browsers show a message at the top of the page.",
      },
      {
        p: "Customers verify on Android 9 or later and iOS 15 or later, in the phone's own browser or inside your app with the SDK. Other browsers are told which ones to use.",
      },
      {
        tip: "Using an in-app browser, like the one inside a chat app? Open the link in Chrome or Safari if the camera doesn't start.",
      },
    ],
  },
  {
    id: "two-factor",
    category: "security",
    title: "Require two-factor sign-in for everyone",
    summary: "Protect every account in your company with a second step.",
    minutes: 2,
    body: [
      {
        p: "Admins can require two-factor sign-in in Security & Compliance. People without it are asked to set it up at their next sign-in.",
      },
      { tip: "Each person should save their recovery codes. An Admin can't see them." },
    ],
  },
  {
    id: "safe-support",
    category: "security",
    title: "Share information with support safely",
    summary: "What to send in a ticket, and what never to send.",
    minutes: 2,
    body: [
      {
        p: "Support can help with a session ID alone. Never attach customer documents, selfies, passwords or API secrets to a ticket.",
      },
      { tip: "Octify support can't open your customers' verification data unless you approve it for a specific case." },
    ],
  },
];

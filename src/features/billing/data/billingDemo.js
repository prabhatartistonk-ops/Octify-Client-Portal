import { DEMO_COMPANY, DEMO_WORKSPACES } from "../../../lib/demoData";
import { SERVICES } from "../../verifications/data/verificationsConfig";

// Demo billing history for the UI phase. Replaced by the API later. All amounts in cents (USD).
const NOW = Date.now();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(NOW - ms).toISOString();

function seeded(seed) {
  let value = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export const DEMO_PLAN = {
  name: "Growth",
  model: "subscription",
  fee: 49900,
  included: 1000,
  used: 642,
  cycleStart: ago(21 * DAY),
  renewsAt: new Date(NOW + 9 * DAY).toISOString(),
  extra: "Verifications over 1,000 are charged per check at price list rates.",
  status: "Active",
  services: ["Identity document", "Liveness", "Face matching", "Email and phone", "Device and IP", "Questionnaires"],
  discount: { label: "Volume discount", rate: 0.1, text: "10% off per-check prices above 5,000 checks a month" },
};

// Service catalogue (PR-294). Countries are where the service is offered to this account.
export const SERVICE_CATALOGUE = [
  {
    key: "document",
    text: "Live capture and checks of an identity document",
    countries: "All accepted countries",
    conditions: "Charged once the document is checked",
    status: "Available",
  },
  {
    key: "liveness",
    text: "Checks that a real person is in front of the camera",
    countries: "All accepted countries",
    conditions: "Charged per completed check, retries within the limit are free",
    status: "Available",
  },
  {
    key: "face",
    text: "Compares the live face with the document photo",
    countries: "All accepted countries",
    conditions: "Charged per comparison",
    status: "Available",
  },
  {
    key: "email",
    text: "Confirms the customer controls an email address",
    countries: "All",
    conditions: "Charged once the code is confirmed or expires",
    status: "Available",
  },
  {
    key: "phone",
    text: "Confirms the customer controls a phone number",
    countries: "All",
    conditions: "Charged per number checked",
    status: "Available",
  },
  {
    key: "device",
    text: "Device and network risk signals",
    countries: "All",
    conditions: "Charged per session",
    status: "Available",
  },
  {
    key: "address",
    text: "Reads and checks a proof of address",
    countries: "India, Nigeria, Ghana, Jamaica, United States",
    conditions: "Charged once the document is read",
    status: "Available",
  },
  {
    key: "age",
    text: "Estimates age from the selfie",
    countries: "All",
    conditions: "Charged per estimate",
    status: "Available",
  },
  {
    key: "government",
    text: "Checks details against an official source",
    countries: "India",
    conditions: "Charged per lookup, including no-match results",
    status: "Limited",
  },
  {
    key: "video",
    text: "Scheduled video call with an AI or human agent",
    countries: "India, United States",
    conditions: "Charged once the call ends",
    status: "Available",
  },
  {
    key: "questionnaire",
    text: "Custom questions in the flow",
    countries: "All",
    conditions: "Included",
    status: "Available",
  },
].map((item) => ({ ...item, label: SERVICES[item.key].label, price: SERVICES[item.key].price }));

export const KYB_SERVICE = { label: "Business verification (KYB)", price: 200 };

export const DEMO_WALLET_SETTINGS = {
  lowBalanceAlert: 150000,
  autoTopUp: { enabled: false, below: 50000, amount: 100000, monthlyCap: 300000, method: "Visa ending 4242" },
  spendingLimit: { monthly: 400000, perWorkspace: { ws_savings: 200000, ws_loans: 150000, ws_cards: null } },
};

const ws = DEMO_WORKSPACES.map((item) => item.id);
const sessions = [
  "ses_8f21c0",
  "ses_8f1f45",
  "ses_8f1a02",
  "ses_8f16e9",
  "ses_8f12b4",
  "ses_8f0f30",
  "ses_8f2a10",
  "ses_8f1d77",
  "ses_8f0d11",
];
const priced = ["document", "liveness", "face", "email", "phone", "device", "address", "age", "government"];

// Billing events (PR-311 to PR-313). One per chargeable check; duplicates are listed but not charged.
function buildEvents() {
  const random = seeded("billing-events");
  const list = [];
  for (let index = 0; index < 140; index += 1) {
    const service = priced[Math.floor(random() * priced.length)];
    const roll = random();
    const rule =
      roll < 0.62
        ? "success"
        : roll < 0.74
          ? "failed"
          : roll < 0.8
            ? "incomplete"
            : roll < 0.86
              ? "resubmission"
              : roll < 0.9
                ? "retry"
                : roll < 0.93
                  ? "cancelled"
                  : roll < 0.97
                    ? "thirdParty"
                    : "review";
    const free = rule === "retry" || rule === "cancelled";
    const amount = free ? 0 : rule === "review" ? 50 : SERVICES[service].price;
    list.push({
      id: `bop_${(90210 - index * 7).toString(36)}`,
      at: ago(index * 4.8 * HOUR + random() * 2 * HOUR),
      workspace: ws[index % 3],
      session: sessions[index % sessions.length],
      service: rule === "review" ? "review" : service,
      rule,
      priceVersion: index > 110 ? "Price list v2" : "Price list v3",
      amount,
      status: free ? "Not charged" : "Charged",
      duplicateOf: null,
      flagged: false,
    });
  }
  list.splice(3, 0, {
    ...list[2],
    id: "bop_dup01",
    at: new Date(new Date(list[2].at).getTime() + 40000).toISOString(),
    amount: 0,
    status: "Duplicate ignored",
    duplicateOf: list[2].id,
  });
  list[17] = {
    ...list[17],
    flagged: true,
    flagText: "No matching wallet debit found during reconciliation. Octify finance is checking it.",
  };
  return list;
}
export const DEMO_EVENTS = buildEvents();

// Payments (PR-302, PR-303). Only successful, verified payments credit the wallet.
export const DEMO_PAYMENTS = [
  {
    id: "pay_7781",
    method: "bank",
    amount: 100000,
    tax: 18000,
    status: "Pending",
    createdAt: ago(5 * HOUR),
    creditedTx: null,
    reference: "OCT-TOPUP-7781",
    note: "Waiting for the bank to confirm the transfer.",
  },
  {
    id: "pay_7769",
    method: "gateway",
    amount: 50000,
    tax: 9000,
    status: "Successful",
    createdAt: ago(6 * DAY),
    creditedTx: "txn_50211",
    reference: "rzp_Nf82kQ",
    note: "A second success notification from the gateway was ignored, so the wallet was credited once.",
  },
  {
    id: "pay_7764",
    method: "gateway",
    amount: 50000,
    tax: 9000,
    status: "Failed",
    createdAt: ago(6 * DAY + 2 * HOUR),
    creditedTx: null,
    reference: "rzp_Nf6t2A",
    note: "Card declined by the bank. Nothing was added to the wallet.",
  },
  {
    id: "pay_7752",
    method: "gateway",
    amount: 25000,
    tax: 4500,
    status: "Cancelled",
    createdAt: ago(13 * DAY),
    creditedTx: null,
    reference: "rzp_NdX19c",
    note: "Closed before paying.",
  },
  {
    id: "pay_7740",
    method: "gateway",
    amount: 200000,
    tax: 36000,
    status: "Successful",
    createdAt: ago(20 * DAY),
    creditedTx: "txn_49870",
    reference: "rzp_NbQ71m",
  },
  {
    id: "pay_7731",
    method: "bank",
    amount: 100000,
    tax: 18000,
    status: "Partially Refunded",
    createdAt: ago(34 * DAY),
    creditedTx: "txn_49512",
    reference: "OCT-TOPUP-7731",
    note: "$200.00 refunded by Octify finance at your request (refund txn_49640).",
  },
  {
    id: "pay_7719",
    method: "gateway",
    amount: 30000,
    tax: 5400,
    status: "Refunded",
    createdAt: ago(48 * DAY),
    creditedTx: "txn_49188",
    reference: "rzp_NXa04p",
    note: "Paid twice by mistake; refunded in full.",
  },
  {
    id: "pay_7708",
    method: "gateway",
    amount: 150000,
    tax: 27000,
    status: "Processing",
    createdAt: ago(20 * 60 * 1000),
    creditedTx: null,
    reference: "rzp_Nh1c8Z",
    note: "The gateway is confirming the payment.",
  },
];

// Wallet transactions (PR-304, PR-305). balanceAfter is the available balance afterwards.
function buildTransactions() {
  const rows = [
    {
      id: "txn_50290",
      type: "reservation",
      amount: -1200,
      at: ago(40 * 60 * 1000),
      ref: "ses_8f21c0",
      status: "Held",
      text: "Funds held for a new session (4 checks)",
    },
    {
      id: "txn_50288",
      type: "verification",
      amount: -105,
      at: ago(1.2 * HOUR),
      ref: "ses_8f1f45",
      status: "Completed",
      text: "Document, liveness and face checks",
    },
    {
      id: "txn_50285",
      type: "release",
      amount: 800,
      at: ago(3 * HOUR),
      ref: "ses_8f16e9",
      status: "Completed",
      text: "Unused hold released: session expired",
    },
    {
      id: "txn_50281",
      type: "verification",
      amount: -127,
      at: ago(5 * HOUR),
      ref: "ses_8f1a02",
      status: "Completed",
      text: "Document, liveness, face, phone and email checks",
    },
    {
      id: "txn_50276",
      type: "service",
      amount: -180,
      at: ago(9 * HOUR),
      ref: "bk_1186",
      status: "Completed",
      text: "Video KYC call (AI agent)",
    },
    {
      id: "txn_50270",
      type: "service",
      amount: -200,
      at: ago(30 * HOUR),
      ref: "kyb_1044",
      status: "Completed",
      text: "Business verification",
    },
    {
      id: "txn_50211",
      type: "topup",
      amount: 50000,
      at: ago(6 * DAY),
      ref: "pay_7769",
      status: "Completed",
      text: "Online payment",
    },
    {
      id: "txn_50190",
      type: "adjustment",
      amount: 1500,
      at: ago(9 * DAY),
      ref: "bop_dup01",
      status: "Completed",
      text: "Credit for a provider outage",
      adjustment: {
        reason: "Government database lookups failed during a provider outage on 12 Dec",
        by: "Ritu Bansal (Octify finance)",
        approvedBy: "Karan Shah (Octify finance)",
        approvedAt: ago(9 * DAY),
      },
    },
    {
      id: "txn_50110",
      type: "promo",
      amount: 2500,
      at: ago(15 * DAY),
      ref: "PROMO-WELCOME25",
      status: "Completed",
      text: "Welcome credit",
    },
    {
      id: "txn_49870",
      type: "topup",
      amount: 200000,
      at: ago(20 * DAY),
      ref: "pay_7740",
      status: "Completed",
      text: "Online payment",
    },
    {
      id: "txn_49820",
      type: "service",
      amount: -49900,
      at: ago(21 * DAY),
      ref: "plan_growth",
      status: "Completed",
      text: "Growth plan, monthly fee",
    },
    {
      id: "txn_49640",
      type: "refund",
      amount: -20000,
      at: ago(30 * DAY),
      ref: "pay_7731",
      status: "Completed",
      text: "Partial refund of a bank transfer",
    },
    {
      id: "txn_49512",
      type: "topup",
      amount: 100000,
      at: ago(34 * DAY),
      ref: "pay_7731",
      status: "Completed",
      text: "Bank transfer",
    },
  ];
  const random = seeded("tx");
  for (let index = 0; index < 22; index += 1) {
    const amount = -Math.round(60 + random() * 140);
    rows.push({
      id: `txn_4${9500 - index * 13}`,
      type: "verification",
      amount,
      at: ago((35 + index * 1.6) * DAY),
      ref: sessions[index % sessions.length],
      status: "Completed",
      text: "Verification checks",
    });
  }
  rows.sort((a, b) => new Date(b.at) - new Date(a.at));
  let balance = 124550;
  return rows.map((row) => {
    const result = { ...row, currency: "USD", company: DEMO_COMPANY.name, balanceAfter: balance };
    balance -= row.amount;
    return result;
  });
}
export const DEMO_TRANSACTIONS = buildTransactions();

// Invoices (PR-318). Each documents prepaid transactions; none creates a payment obligation.
export const DEMO_INVOICES = [
  {
    number: "OCT-INV-2026-0012",
    period: "1 to 30 Nov 2026",
    issuedAt: ago(21 * DAY),
    lines: [
      ["Growth plan, monthly fee", 49900],
      ["Verification checks above plan (482)", 38560],
      ["Video KYC calls (6)", 1080],
      ["Business verifications (3)", 600],
    ],
    discount: 3856,
    txRef: "txn_49820",
  },
  {
    number: "OCT-INV-2026-0011",
    period: "1 to 31 Oct 2026",
    issuedAt: ago(52 * DAY),
    lines: [
      ["Growth plan, monthly fee", 49900],
      ["Verification checks above plan (301)", 24080],
      ["Business verifications (2)", 400],
    ],
    discount: 2408,
    txRef: "txn_48990",
  },
  {
    number: "OCT-INV-2026-0010",
    period: "1 to 30 Sept 2026",
    issuedAt: ago(82 * DAY),
    lines: [
      ["Growth plan, monthly fee", 49900],
      ["Verification checks above plan (122)", 9760],
    ],
    discount: 0,
    txRef: "txn_48210",
  },
  {
    number: "OCT-INV-2026-0009",
    period: "Top-up 24 Aug 2026",
    issuedAt: ago(120 * DAY),
    lines: [["Wallet top-up", 100000]],
    discount: 0,
    txRef: "txn_47702",
    topUp: true,
  },
].map((invoice) => {
  const subtotal = invoice.lines.reduce((sum, [, amount]) => sum + amount, 0) - invoice.discount;
  const tax = Math.round(subtotal * 0.18);
  return {
    ...invoice,
    subtotal,
    tax,
    total: subtotal + tax,
    currency: "USD",
    status: "Paid from wallet",
    company: DEMO_COMPANY,
  };
});

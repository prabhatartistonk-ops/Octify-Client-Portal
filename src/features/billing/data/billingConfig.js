/*
  Wallet, billing and pricing (screen guide 12.1 to 12.6, PR-293 to PR-322). Amounts are in cents (USD).
  Values marked PROPOSAL aren't fixed by the PRD and need team confirmation.
*/

// Sessions already in progress may take the wallet down to this. Once per wallet, never for new sessions (PR-307, PR-314).
export const NEGATIVE_LIMIT = -2500;

// PROPOSAL: top-up amounts and the smallest top-up.
export const TOP_UP_PRESETS = [10000, 50000, 100000, 250000];
export const MIN_TOP_UP = 5000;

// PROPOSAL: tax follows the billing configuration (PR-317); here India GST for the demo company.
export const TAX = { label: "GST", rate: 0.18 };

export const PAYMENT_METHODS = {
  gateway: {
    label: "Online payment",
    text: "Card, UPI or net banking through the payment gateway. Credited once the gateway confirms it.",
  },
  bank: {
    label: "Bank transfer",
    text: "Send a transfer with the reference shown. Credited once the bank confirms it, usually 1 to 2 working days.",
  },
};

// Payment statuses (PR-303).
export const PAYMENT_STATUSES = {
  Pending: "neutral",
  Processing: "brand",
  Successful: "success",
  Failed: "danger",
  Cancelled: "neutral",
  Refunded: "info",
  "Partially Refunded": "info",
};

// Wallet transaction types (PR-305).
export const TRANSACTION_TYPES = {
  topup: "Wallet top-up",
  verification: "Verification charge",
  service: "Service charge",
  refund: "Refund",
  promo: "Promotional credit",
  adjustment: "Manual adjustment",
  reservation: "Balance reservation",
  release: "Reservation release",
};

// How each kind of activity is billed (PR-312). PROPOSAL: the exact rules come from the price list.
export const BILLING_RULES = {
  success: "Successful check",
  failed: "Failed check (charged once the check ran)",
  incomplete: "Incomplete session (only checks that ran)",
  retry: "Customer retry (free within the retry limit)",
  resubmission: "Resubmission (new checks charged)",
  cancelled: "Cancelled session (nothing charged)",
  feature: "Individual feature",
  review: "Chargeable manual review",
  thirdParty: "Third-party service",
};

// Pricing models (PR-293). Every one of them uses the prepaid wallet.
export const PRICING_MODELS = [
  { id: "per-verification", label: "Pay per verification", text: "One price for each finished verification." },
  { id: "per-feature", label: "Pay per feature", text: "Each check is priced on its own." },
  { id: "subscription", label: "Monthly subscription", text: "A monthly fee with included verifications." },
  { id: "volume", label: "Volume pricing", text: "Lower prices as monthly volume grows." },
  { id: "enterprise", label: "Enterprise pricing", text: "Agreed rates for large companies." },
];

export const PRICE_LIST = { version: "Price list v3", since: "2026-11-01" };

/*
  Billing currencies (PR-316). The wallet is in USD; the others wait for the commercial decision on wallet
  currencies (PRD 73). PROPOSAL: candidates taken from the launch markets.
*/
export const CURRENCIES = [
  { code: "USD", name: "US dollar", status: "Active" },
  { code: "INR", name: "Indian rupee", status: "Not available yet" },
  { code: "NGN", name: "Nigerian naira", status: "Not available yet" },
  { code: "GHS", name: "Ghanaian cedi", status: "Not available yet" },
  { code: "TZS", name: "Tanzanian shilling", status: "Not available yet" },
  { code: "JMD", name: "Jamaican dollar", status: "Not available yet" },
];

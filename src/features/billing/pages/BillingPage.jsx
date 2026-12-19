import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Wallet & Billing screens (screen guide section 14).
export default function BillingPage() {
  return (
    <ModulePlaceholder
      title="Wallet & Billing"
      description="Prepaid wallet, top-ups, transactions, invoices and pricing."
      guideSection="14"
      prd="PR-293 to PR-322"
      screens={[
        "Wallet overview",
        "Top-up flow",
        "Transactions",
        "Payments",
        "Invoices",
        "Plan and pricing",
        "Usage and spending",
        "Alerts, auto top-up and spending limits",
      ]}
    />
  );
}

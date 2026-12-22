import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useBillingContext } from "../hooks/useBillingContext";
import EventsPage from "./EventsPage";
import InvoicesPage from "./InvoicesPage";
import PaymentsPage from "./PaymentsPage";
import PricingPage from "./PricingPage";
import TransactionsPage from "./TransactionsPage";
import WalletPage from "./WalletPage";

// Wallet & Billing, screen guide 12.1 to 12.6 (PR-293 to PR-322).
export default function BillingPage() {
  const { canManage } = useBillingContext();
  return (
    <>
      <PageHeader
        title="Wallet & Billing"
        description="Your prepaid wallet, payments, transactions, billing events, invoices and plan."
      />
      {!canManage && (
        <div className="mb-5">
          <Alert tone="info">
            You can view billing. Only Admins and Finance can add funds or change wallet settings.
          </Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="wallet" replace />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="*" element={<Navigate to="wallet" replace />} />
      </Routes>
    </>
  );
}

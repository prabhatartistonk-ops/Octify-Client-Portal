import { NavLink } from "react-router-dom";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { cn } from "../../../lib/utils";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/billing/wallet", label: "Wallet" },
  { to: "/billing/payments", label: "Payments" },
  { to: "/billing/transactions", label: "Transactions" },
  { to: "/billing/events", label: "Billing events" },
  { to: "/billing/invoices", label: "Invoices" },
  { to: "/billing/pricing", label: "Plan and pricing" },
];
 
export function BillingNav() {
  const t = useT();
  return (
    <nav aria-label="Wallet and billing pages" className="mb-5 flex scrollbar-none gap-1 overflow-x-auto">
      {/* {TABS.map((tab) => ( 
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              "relative isolate shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              isActive ? "text-ink" : "text-muted hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <TabIndicator group="billing-pages" variant="pill" />}
              {t(tab.label)}
            </>
          )}
        </NavLink>
      ))} */}
    </nav>
  );
}

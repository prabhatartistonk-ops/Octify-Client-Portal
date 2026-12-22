/*
  What each role may do in Wallet & Billing. PROPOSAL from screen guide 12 ("Finance and Admins"): they add
  funds and change wallet settings; Managers can look.
*/
export function getBillingAccess(role) {
  return { canManage: ["Admin", "Finance"].includes(role) };
}

// Wallet state for the -$25 rule (PR-306, PR-307, PR-314).
export function walletState(available, settings, limit) {
  if (available <= limit) return { id: "paused", label: "Paused at the limit", tone: "danger" };
  if (available <= 0) return { id: "negative", label: "Top-up needed", tone: "danger" };
  if (available < settings.lowBalanceAlert) return { id: "low", label: "Low balance", tone: "warning" };
  return { id: "ok", label: "Healthy", tone: "success" };
}

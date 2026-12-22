import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_WALLET } from "../../../lib/demoData";
import { DEMO_PAYMENTS, DEMO_TRANSACTIONS, DEMO_WALLET_SETTINGS } from "../data/billingDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const newId = (prefix) => `${prefix}_${Math.floor(Math.random() * 90000 + 10000)}`;

/*
  Wallet state changed in this browser during the UI phase. Only a confirmed, successful payment adds money
  (PR-302, PR-426); a payment is credited at most once, however many notifications arrive.
*/
export const useWalletStore = create(
  persist(
    (set, get) => ({
      available: DEMO_WALLET.available,
      reserved: DEMO_WALLET.reserved,
      settings: DEMO_WALLET_SETTINGS,
      payments: DEMO_PAYMENTS,
      transactions: DEMO_TRANSACTIONS,

      saveSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      startPayment: ({ method, amount, tax }) => {
        const id = newId("pay");
        set((state) => ({
          payments: [
            {
              id,
              method,
              amount,
              tax,
              status: method === "bank" ? "Pending" : "Processing",
              createdAt: now(),
              creditedTx: null,
              reference:
                method === "bank" ? `OCT-TOPUP-${id.split("_")[1]}` : `rzp_${Math.random().toString(36).slice(2, 8)}`,
              note:
                method === "bank"
                  ? "Waiting for the bank to confirm the transfer."
                  : "The gateway is confirming the payment.",
            },
            ...state.payments,
          ],
        }));
        return id;
      },
      // Called when the gateway confirms. A second confirmation for the same payment changes nothing.
      confirmPayment: (id, success) => {
        const payment = get().payments.find((item) => item.id === id);
        if (!payment || ["Successful", "Failed"].includes(payment.status)) return;
        if (!success) {
          set((state) => ({
            payments: state.payments.map((item) =>
              item.id === id
                ? { ...item, status: "Failed", note: "The payment didn't go through. Nothing was added to the wallet." }
                : item,
            ),
          }));
          return;
        }
        const txId = newId("txn");
        set((state) => {
          const available = state.available + payment.amount;
          return {
            available,
            payments: state.payments.map((item) =>
              item.id === id ? { ...item, status: "Successful", creditedTx: txId, note: "Added to the wallet." } : item,
            ),
            transactions: [
              {
                id: txId,
                type: "topup",
                amount: payment.amount,
                currency: "USD",
                at: now(),
                ref: id,
                status: "Completed",
                text: "Online payment",
                balanceAfter: available,
              },
              ...state.transactions,
            ],
          };
        });
      },
      cancelPayment: (id) =>
        set((state) => ({
          payments: state.payments.map((item) =>
            item.id === id ? { ...item, status: "Cancelled", note: "Cancelled before paying." } : item,
          ),
        })),
    }),
    { name: "octify-wallet", version: 1 },
  ),
);

syncAcrossTabs(useWalletStore);

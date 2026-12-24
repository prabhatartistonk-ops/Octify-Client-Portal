import { create } from "zustand";
import { persist } from "zustand/middleware";
import { syncAcrossTabs } from "../../../lib/crossTabSync";
import { useOnboardingStore } from "../../onboarding/stores/useOnboardingStore";
import { DOWNLOAD_DAYS, NOTICE_DAYS } from "../data/accountTiming";

const DAY = 24 * 60 * 60 * 1000;
const now = () => new Date().toISOString();
const inDays = (days, from = Date.now()) => new Date(from + days * DAY).toISOString();
const newId = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const DEMO_EXPORTS = [
  {
    id: "exp_demo2",
    parts: ["records", "kyb", "billing"],
    format: "csv",
    requestedBy: "usr_neha",
    requestedAt: new Date(Date.now() - 3 * DAY).toISOString(),
    status: "Ready",
    readyAt: new Date(Date.now() - 3 * DAY + 20 * 60 * 1000).toISOString(),
    expiresAt: inDays(DOWNLOAD_DAYS - 3),
    size: 48_200_000,
  },
  {
    id: "exp_demo1",
    parts: ["records", "media"],
    format: "json",
    requestedBy: "usr_prabhat",
    requestedAt: new Date(Date.now() - 21 * DAY).toISOString(),
    status: "Ready",
    approvedBy: "usr_neha",
    decidedBy: "usr_neha",
    decidedAt: new Date(Date.now() - 21 * DAY + 2 * 60 * 60 * 1000).toISOString(),
    readyAt: new Date(Date.now() - 21 * DAY + 3 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() - 14 * DAY).toISOString(),
    size: 2_640_000_000,
  },
];

// Exports and the closure request. A file is ready a few seconds after it's asked for (demo only).
export const useAccountStore = create(
  persist(
    (set) => ({
      exports: DEMO_EXPORTS,
      closure: null,

      requestExport: ({ parts, format }, userId) =>
        set((state) => {
          const sensitive = parts.includes("media");
          return {
            exports: [
              {
                id: newId("exp"),
                parts,
                format,
                requestedBy: userId,
                requestedAt: now(),
                status: sensitive ? "Waiting" : "Ready",
                readyAt: sensitive ? null : inDays(6 / 86400),
                expiresAt: sensitive ? null : inDays(DOWNLOAD_DAYS),
                size: 12_000_000 * parts.length,
              },
              ...state.exports,
            ],
          };
        }),

      requestClosure: ({ reason, note }, userId) =>
        set({
          closure: { id: newId("cls"), reason, note, requestedBy: userId, requestedAt: now(), status: "Waiting" },
        }),

      cancelClosure: (userId) =>
        set((state) =>
          state.closure && ["Waiting", "Scheduled"].includes(state.closure.status)
            ? { closure: { ...state.closure, status: "Cancelled", cancelledBy: userId, cancelledAt: now() } }
            : {},
        ),

      // Only a request still waiting can be decided, and never by the person who asked (PR-040).
      decide: (kind, id, approved, userId, reason = "") =>
        set((state) => {
          const stamp = { decidedBy: userId, decidedAt: now(), rejection: approved ? undefined : reason };
          if (kind === "closure") {
            const item = state.closure;
            if (!item || item.id !== id || item.status !== "Waiting" || item.requestedBy === userId) return {};
            return {
              closure: {
                ...item,
                ...stamp,
                status: approved ? "Scheduled" : "Rejected",
                effectiveAt: approved ? inDays(NOTICE_DAYS) : undefined,
              },
            };
          }
          return {
            exports: state.exports.map((item) =>
              item.id === id && item.status === "Waiting" && item.requestedBy !== userId
                ? {
                    ...item,
                    ...stamp,
                    status: approved ? "Ready" : "Rejected",
                    approvedBy: approved ? userId : undefined,
                    readyAt: approved ? inDays(6 / 86400) : null,
                    expiresAt: approved ? inDays(DOWNLOAD_DAYS) : null,
                  }
                : item,
            ),
          };
        }),

      // Demo: jump to the closure date, so the closed account can be shown.
      closeNow: () =>
        set((state) => {
          useOnboardingStore.getState().previewStatus("Closed");
          return { closure: { ...state.closure, status: "Closed", closedAt: now(), effectiveAt: now() } };
        }),

      // Demo: open the account again, to start over.
      reopenDemo: () =>
        set(() => {
          useOnboardingStore.getState().previewStatus("Sandbox Active");
          return { closure: null };
        }),
    }),
    { name: "octify-account", version: 1 },
  ),
);

syncAcrossTabs(useAccountStore);

// What an export looks like now: a ready file can still be preparing for a few seconds, or have expired.
export function exportState(item, at = Date.now()) {
  if (item.status !== "Ready") return item.status;
  if (new Date(item.readyAt).getTime() > at) return "Preparing";
  if (new Date(item.expiresAt).getTime() < at) return "Expired";
  return "Ready";
}

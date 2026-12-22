import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const daysAhead = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const DEMO_LINKS = [
  {
    id: "lnk_retail01",
    type: "reusable",
    workflow: "wf_retail",
    url: "https://verify.octify.example/r/lnk_retail01",
    createdAt: daysAgo(12),
    expiresAt: daysAhead(18),
    status: "Active",
    sessionsCreated: 214,
    createdBy: DEMO_USER.id,
  },
  {
    id: "lnk_8f12b4",
    type: "single",
    workflow: "wf_video",
    session: "ses_8f12b4",
    url: "https://verify.octify.example/s/lnk_8f12b4",
    createdAt: daysAgo(0),
    expiresAt: daysAhead(1),
    status: "Active",
    sessionsCreated: 1,
    createdBy: "usr_neha",
  },
  {
    id: "lnk_loans02",
    type: "reusable",
    workflow: "wf_loans",
    url: "https://verify.octify.example/r/lnk_loans02",
    createdAt: daysAgo(40),
    expiresAt: daysAgo(10),
    status: "Expired",
    sessionsCreated: 87,
    createdBy: "usr_arjun",
  },
];

/*
  What the user changed in this browser during the UI phase: new sessions, cancellations, links and exports.
  The demo records stay as they are; these changes are laid on top (see utils/records.js).
*/
export const useVerificationsStore = create(
  persist(
    (set) => ({
      created: [],
      changes: {},
      links: DEMO_LINKS,
      exports: [],

      addSession: (record) => set((state) => ({ created: [record, ...state.created] })),
      cancelSession: (id, reason) =>
        set((state) => ({
          changes: {
            ...state.changes,
            [id]: {
              status: "cancelled",
              cancelReason: reason,
              cancelledAt: new Date().toISOString(),
              cancelledBy: DEMO_USER.id,
            },
          },
        })),
      // Manual Review (screen guide section 6). Every action adds a review history entry (PR-211).
      decideSession: (id, status, entry) =>
        set((state) => {
          const now = new Date().toISOString();
          const current = state.changes[id] ?? {};
          return {
            changes: {
              ...state.changes,
              [id]: {
                ...current,
                status,
                decidedFrom: "review",
                reviewedBy: DEMO_USER.id,
                reviewer: null,
                decisionNote: entry.note,
                resubmissionRequest: entry.resubmission ?? null,
                completedAt: status === "resubmission" ? null : now,
                decidedAt: now,
                updatedAt: now,
                reviewLog: [
                  ...(current.reviewLog ?? []),
                  { ...entry, at: now, reviewer: DEMO_USER.name, from: "review", to: status },
                ],
              },
            },
          };
        }),
      escalateSession: (id, to, note) =>
        set((state) => {
          const now = new Date().toISOString();
          const current = state.changes[id] ?? {};
          const entry = {
            at: now,
            reviewer: DEMO_USER.name,
            decision: "Escalated",
            from: "review",
            to: "review",
            note,
          };
          return {
            changes: {
              ...state.changes,
              [id]: {
                ...current,
                escalation: { to, by: DEMO_USER.id, note, at: now },
                updatedAt: now,
                reviewLog: [...(current.reviewLog ?? []), entry],
              },
            },
          };
        }),
      // Correcting OCR keeps the original value (PR-102).
      correctField: (id, correction) =>
        set((state) => {
          const now = new Date().toISOString();
          const current = state.changes[id] ?? {};
          const item = { ...correction, by: DEMO_USER.name, at: now };
          const entry = {
            at: now,
            reviewer: DEMO_USER.name,
            decision: "Corrected data",
            from: current.status ?? "review",
            to: current.status ?? "review",
            note: `${correction.field}: "${correction.original}" to "${correction.value}". ${correction.reason}`,
          };
          return {
            changes: {
              ...state.changes,
              [id]: {
                ...current,
                corrections: [...(current.corrections ?? []), item],
                updatedAt: now,
                reviewLog: [...(current.reviewLog ?? []), entry],
              },
            },
          };
        }),
      addNote: (id, text, author = DEMO_USER.name) =>
        set((state) => {
          const now = new Date().toISOString();
          const current = state.changes[id] ?? {};
          return {
            changes: {
              ...state.changes,
              [id]: { ...current, notes: [...(current.notes ?? []), { text, author, at: now }], updatedAt: now },
            },
          };
        }),
      // Bulk actions from the list. Each change is checked before it gets here (utils/bulk.js).
      assignSessions: (ids, memberId) =>
        set((state) => ({
          changes: {
            ...state.changes,
            ...Object.fromEntries(
              ids.map((id) => [
                id,
                { ...state.changes[id], reviewer: memberId, assignedTo: memberId, updatedAt: new Date().toISOString() },
              ]),
            ),
          },
        })),
      requestDeletion: (ids, reason) =>
        set((state) => ({
          changes: {
            ...state.changes,
            ...Object.fromEntries(
              ids.map((id) => [
                id,
                {
                  ...state.changes[id],
                  deletion: { reason, requestedAt: new Date().toISOString(), requestedBy: DEMO_USER.id },
                },
              ]),
            ),
          },
        })),
      addLink: (link) => set((state) => ({ links: [link, ...state.links] })),
      addExport: (item) => set((state) => ({ exports: [item, ...state.exports] })),
      resetDemo: () => set({ created: [], changes: {}, links: DEMO_LINKS, exports: [] }),
    }),
    { name: "octify-verifications", version: 1 },
  ),
);

syncAcrossTabs(useVerificationsStore);

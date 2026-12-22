import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEMO_AFFECTED,
  DEMO_CONNECTION,
  DEMO_DATA_REQUESTS,
  DEMO_INCIDENTS,
  DEMO_LEGAL_HOLDS,
  DEMO_MIGRATIONS,
  DEMO_PENDING,
  DEMO_RETENTION,
  DEMO_STORAGE_LOGS,
} from "../data/storageDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
const addLog = (state, type, actor, text, ref = null) => [
  { id: newId("sl"), at: now(), type, actor, text, ref },
  ...state.logs,
];

/*
  Storage settings, health, migrations, retention and data requests changed in this browser during the UI phase.
  Storage changes go through maker-checker (PR-040): someone other than the requester approves them.
*/
export const useStorageStore = create(
  persist(
    (set, get) => ({
      connection: DEMO_CONNECTION,
      incidents: DEMO_INCIDENTS,
      affected: DEMO_AFFECTED,
      migrations: DEMO_MIGRATIONS,
      retention: DEMO_RETENTION,
      holds: DEMO_LEGAL_HOLDS,
      pending: DEMO_PENDING,
      logs: DEMO_STORAGE_LOGS,
      requests: DEMO_DATA_REQUESTS,

      requestChange: (change, userId) =>
        set((state) => ({
          pending: [
            { id: newId("chg"), status: "Waiting", requestedBy: userId, requestedAt: now(), ...change },
            ...state.pending,
          ],
          logs: addLog(
            state,
            change.area === "connection" ? "connection" : "migration",
            userId,
            `Asked for approval: ${change.summary}`,
          ),
        })),
      // Only a change still waiting can be decided, and never by the person who asked (PR-040, PR-422).
      approveChange: (id, userId) =>
        set((state) => {
          const change = state.pending.find((item) => item.id === id);
          if (!change || change.status !== "Waiting" || change.requestedBy === userId) return {};
          const next = {
            pending: state.pending.map((item) =>
              item.id === id ? { ...item, status: "Approved", decidedBy: userId, decidedAt: now() } : item,
            ),
          };
          if (change.patch.retention) next.retention = { ...state.retention, ...change.patch.retention };
          if (change.patch.connection)
            next.connection = { ...state.connection, ...change.patch.connection, activatedAt: now() };
          if (change.patch.migration)
            next.migrations = state.migrations.map((item) =>
              item.id === change.patch.migration
                ? { ...item, status: "In progress", step: 3, copied: Math.round(item.files * 0.35), approvedBy: userId }
                : item,
            );
          next.logs = addLog(
            state,
            change.area === "retention" ? "connection" : change.area === "migration" ? "migration" : "connection",
            userId,
            `Approved: ${change.summary}`,
          );
          return next;
        }),
      rejectChange: (id, userId, reason) =>
        set((state) => {
          const change = state.pending.find((item) => item.id === id);
          if (!change || change.status !== "Waiting" || change.requestedBy === userId) return {};
          return {
            pending: state.pending.map((item) =>
              item.id === id ? { ...item, status: "Rejected", decidedBy: userId, decidedAt: now(), reason } : item,
            ),
            migrations: change.patch.migration
              ? state.migrations.map((item) =>
                  item.id === change.patch.migration ? { ...item, status: "Cancelled" } : item,
                )
              : state.migrations,
            logs: addLog(state, "connection", userId, `Rejected: ${change.summary}`),
          };
        }),

      // A test after the customer fixed access on their side: the open incident closes and paused sessions resume.
      resolveIncident: (userId) =>
        set((state) => ({
          incidents: state.incidents.map((item) =>
            item.resolvedAt ? item : { ...item, resolvedAt: now(), nextRetryAt: null },
          ),
          affected: [],
          connection: { ...state.connection, lastTestAt: now() },
          logs: addLog(
            state,
            "failure",
            userId,
            `Storage failure resolved; ${state.affected.length} paused sessions resumed`,
          ),
        })),
      logTest: (userId, passed) =>
        set((state) => ({
          connection: { ...state.connection, lastTestAt: now() },
          logs: addLog(
            state,
            "connection",
            userId,
            passed ? "Connection test passed (6 of 6 checks)" : "Connection test failed: write access denied",
          ),
        })),

      requestMigration: (migration, userId) => {
        const id = newId("mig");
        set((state) => ({
          migrations: [
            {
              id,
              status: "Waiting for approval",
              step: 0,
              copied: 0,
              requestedBy: userId,
              requestedAt: now(),
              ...migration,
            },
            ...state.migrations,
          ],
          pending: [
            {
              id: newId("chg"),
              area: "migration",
              summary: `Move files to ${migration.to}`,
              patch: { migration: id },
              requestedBy: userId,
              requestedAt: now(),
              status: "Waiting",
            },
            ...state.pending,
          ],
          logs: addLog(state, "migration", userId, `Requested migration to ${migration.to}`),
        }));
        return id;
      },

      submitRequest: (request, userId) => {
        const number = Math.max(...get().requests.map((item) => Number(item.id.split("-")[1]))) + 1;
        const id = `DR-${number}`;
        set((state) => ({
          requests: [
            {
              id,
              requestedBy: userId,
              requestedAt: now(),
              status: request.approval.needed ? "Waiting for approval" : "Processing",
              completedAt: null,
              exceptions: [],
              ...request,
            },
            ...state.requests,
          ],
          logs:
            request.type === "deletion"
              ? addLog(state, "deletion", userId, `Deletion request ${id} submitted`, request.subject)
              : state.logs,
        }));
        return id;
      },
      decideRequest: (id, userId, approve) =>
        set((state) => ({
          requests: state.requests.map((item) =>
            item.id === id
              ? {
                  ...item,
                  approval: { ...item.approval, by: userId, at: now() },
                  status: approve ? "Processing" : "Rejected",
                  completedAt: approve ? null : now(),
                }
              : item,
          ),
        })),
    }),
    { name: "octify-storage", version: 1 },
  ),
);

syncAcrossTabs(useStorageStore);

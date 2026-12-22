import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import {
  DEMO_DELIVERIES,
  DEMO_DEV_ACTIVITY,
  DEMO_ENDPOINTS,
  DEMO_KEYS,
  DEMO_LOGS,
  DEMO_SIMULATIONS,
  DEMO_TRANSFERS,
} from "../data/devDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
const log = (state, text) => [{ id: newId("da"), at: now(), by: DEMO_USER.id, text }, ...state.activity];

/*
  Developer Tools data changed in this browser during the UI phase. Only the last characters of secrets are
  kept, as the real API does (PR-220). Key and webhook changes are written to the activity log (PR-230).
*/
export const useDevStore = create(
  persist(
    (set) => ({
      keys: DEMO_KEYS,
      endpoints: DEMO_ENDPOINTS,
      deliveries: DEMO_DELIVERIES,
      logs: DEMO_LOGS,
      activity: DEMO_DEV_ACTIVITY,
      simulations: DEMO_SIMULATIONS,
      transfers: DEMO_TRANSFERS,

      createKey: (key, secret) => {
        const id = newId("key");
        set((state) => ({
          keys: [
            {
              ...key,
              id,
              last4: secret.slice(-4),
              createdAt: now(),
              createdBy: DEMO_USER.id,
              revokedAt: null,
              lastUsedAt: null,
            },
            ...state.keys,
          ],
          activity: log(state, `Created ${key.environment} key ${key.name}`),
        }));
        return id;
      },
      updateKey: (id, patch, text) =>
        set((state) => ({
          keys: state.keys.map((key) => (key.id === id ? { ...key, ...patch } : key)),
          activity: log(state, text),
        })),
      rotateKey: (id, secret) =>
        set((state) => {
          const key = state.keys.find((item) => item.id === id);
          return {
            keys: state.keys.map((item) =>
              item.id === id ? { ...item, last4: secret.slice(-4), rotatedAt: now() } : item,
            ),
            activity: log(state, `Rotated ${key.name}. The old secret stopped working`),
          };
        }),
      revokeKey: (id) =>
        set((state) => {
          const key = state.keys.find((item) => item.id === id);
          return {
            keys: state.keys.map((item) =>
              item.id === id ? { ...item, revokedAt: now(), revokedBy: DEMO_USER.id } : item,
            ),
            activity: log(state, `Revoked ${key.environment} key ${key.name}`),
          };
        }),

      saveEndpoint: (endpoint, secret) => {
        const id = endpoint.id ?? newId("wh");
        set((state) => {
          const exists = state.endpoints.some((item) => item.id === endpoint.id);
          return {
            endpoints: exists
              ? state.endpoints.map((item) => (item.id === endpoint.id ? { ...item, ...endpoint } : item))
              : [
                  {
                    ...endpoint,
                    id,
                    secretLast4: secret.slice(-4),
                    secretRotatedAt: now(),
                    createdAt: now(),
                    createdBy: DEMO_USER.id,
                  },
                  ...state.endpoints,
                ],
            activity: log(state, `${exists ? "Changed" : "Added"} webhook ${endpoint.name}`),
          };
        });
        return id;
      },
      rotateSigningSecret: (id, secret) =>
        set((state) => {
          const endpoint = state.endpoints.find((item) => item.id === id);
          return {
            endpoints: state.endpoints.map((item) =>
              item.id === id ? { ...item, secretLast4: secret.slice(-4), secretRotatedAt: now() } : item,
            ),
            activity: log(state, `Rotated the signing secret of ${endpoint.name}`),
          };
        }),
      deleteEndpoint: (id) =>
        set((state) => {
          const endpoint = state.endpoints.find((item) => item.id === id);
          return {
            endpoints: state.endpoints.filter((item) => item.id !== id),
            activity: log(state, `Deleted webhook ${endpoint.name}`),
          };
        }),
      addDelivery: (delivery) =>
        set((state) => ({ deliveries: [{ id: newId("dlv"), ...delivery }, ...state.deliveries] })),
      replayDelivery: (id) =>
        set((state) => {
          const original = state.deliveries.find((item) => item.id === id);
          const replay = {
            ...original,
            id: newId("dlv"),
            at: now(),
            attempts: 1,
            status: original.endpoint === "wh_1" ? "Retrying" : "Delivered",
            response: original.endpoint === "wh_1" ? 500 : 200,
            responseMs: 140,
            nextRetryAt: original.endpoint === "wh_1" ? new Date(Date.now() + 60 * 1000).toISOString() : null,
            replayOf: original.id,
          };
          return { deliveries: [replay, ...state.deliveries], activity: log(state, `Replayed ${original.eventId}`) };
        }),

      addSimulation: (simulation) =>
        set((state) => ({
          simulations: [{ id: newId("sim"), at: now(), by: DEMO_USER.id, ...simulation }, ...state.simulations],
        })),
      addTransfer: (transfer, text) =>
        set((state) => ({
          transfers: [{ id: newId("tr"), at: now(), by: DEMO_USER.id, ...transfer }, ...state.transfers],
          activity: log(state, text),
        })),
    }),
    { name: "octify-developers", version: 1 },
  ),
);

syncAcrossTabs(useDevStore);

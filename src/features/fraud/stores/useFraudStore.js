import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import {
  DEFAULT_FRAUD_SETTINGS,
  DEMO_ACTIVITY,
  DEMO_ALLOWLIST,
  DEMO_BLOCKLIST,
  DEMO_RISK_VERSIONS,
  DEMO_RULES,
} from "../data/fraudDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
const log = (state, area, text) => [{ id: newId("act"), at: now(), by: DEMO_USER.id, area, text }, ...state.activity];

/*
  Fraud rules, lists and risk levels changed in this browser during the UI phase.
  Every change is also written to the activity log, because these changes are audited (PR-179, PR-180, PR-188).
*/
export const useFraudStore = create(
  persist(
    (set) => ({
      rules: DEMO_RULES,
      settings: DEFAULT_FRAUD_SETTINGS,
      lists: { block: DEMO_BLOCKLIST, allow: DEMO_ALLOWLIST },
      riskVersions: DEMO_RISK_VERSIONS,
      activity: DEMO_ACTIVITY,

      saveRule: (rule) =>
        set((state) => {
          const existing = state.rules.find((item) => item.id === rule.id);
          if (!existing) {
            const number = Math.max(100, ...state.rules.map((item) => Number(item.id.split("-")[1]))) + 1;
            const created = {
              ...rule,
              id: `FR-${number}`,
              version: 1,
              createdAt: now(),
              updatedAt: now(),
              updatedBy: DEMO_USER.id,
            };
            return {
              rules: [...state.rules, created],
              activity: log(state, "rules", `Created ${created.id} ${created.name}`),
            };
          }
          const next = {
            ...existing,
            ...rule,
            version: existing.version + 1,
            updatedAt: now(),
            updatedBy: DEMO_USER.id,
          };
          return {
            rules: state.rules.map((item) => (item.id === rule.id ? next : item)),
            activity: log(state, "rules", `Changed ${next.id} ${next.name} to v${next.version}`),
          };
        }),
      setRuleStatus: (id, status) =>
        set((state) => {
          const rule = state.rules.find((item) => item.id === id);
          return {
            rules: state.rules.map((item) =>
              item.id === id ? { ...item, status, updatedAt: now(), updatedBy: DEMO_USER.id } : item,
            ),
            activity: log(state, "rules", `${status === "active" ? "Turned on" : "Paused"} ${id} ${rule.name}`),
          };
        }),
      deleteRule: (id) =>
        set((state) => {
          const rule = state.rules.find((item) => item.id === id);
          return {
            rules: state.rules.filter((item) => item.id !== id),
            activity: log(state, "rules", `Deleted ${id} ${rule.name}. Past decisions keep its reference.`),
          };
        }),
      saveSettings: (settings, text) => set((state) => ({ settings, activity: log(state, "settings", text) })),

      saveEntry: (list, entry, label) =>
        set((state) => {
          const items = state.lists[list];
          const exists = items.some((item) => item.id === entry.id);
          const area = list === "block" ? "blocklist" : "allowlist";
          const next = exists
            ? items.map((item) =>
                item.id === entry.id ? { ...item, ...entry, updatedAt: now(), updatedBy: DEMO_USER.id } : item,
              )
            : [
                {
                  ...entry,
                  id: newId(list === "block" ? "bl" : "al"),
                  createdAt: now(),
                  createdBy: DEMO_USER.id,
                  expiredAt: null,
                },
                ...items,
              ];
          return {
            lists: { ...state.lists, [list]: next },
            activity: log(state, area, `${exists ? "Changed" : "Added"} ${label} ${entry.value}`),
          };
        }),
      expireEntry: (list, id) =>
        set((state) => {
          const entry = state.lists[list].find((item) => item.id === id);
          return {
            lists: {
              ...state.lists,
              [list]: state.lists[list].map((item) => (item.id === id ? { ...item, expiredAt: now() } : item)),
            },
            activity: log(state, list === "block" ? "blocklist" : "allowlist", `Expired ${entry.value}`),
          };
        }),

      saveRiskLevels: ({ lowMax, mediumMax, note }) =>
        set((state) => {
          const version = state.riskVersions[0].version + 1;
          return {
            riskVersions: [{ version, lowMax, mediumMax, note, at: now(), by: DEMO_USER.id }, ...state.riskVersions],
            activity: log(
              state,
              "risk",
              `Changed risk levels to v${version} (Low to ${lowMax}, Medium to ${mediumMax})`,
            ),
          };
        }),
    }),
    { name: "octify-fraud", version: 1 },
  ),
);

syncAcrossTabs(useFraudStore);

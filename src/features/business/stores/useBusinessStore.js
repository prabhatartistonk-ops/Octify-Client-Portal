import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import { DEMO_KYB_CASES } from "../data/businessDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

/*
  Business verification changes made in this browser during the UI phase: new cases and every action on a case.
  Demo cases stay as they are; changes are laid on top and also written to the case history.
*/
export const useBusinessStore = create(
  persist(
    (set) => ({
      created: [],
      changes: {},
      addCase: (item) => set((state) => ({ created: [item, ...state.created] })),
      update: (id, change, event) =>
        set((state) => {
          const current = state.changes[id] ?? {};
          const now = new Date().toISOString();
          return {
            changes: {
              ...state.changes,
              [id]: {
                ...current,
                ...change,
                events: [...(current.events ?? []), { ...event, at: now, actor: DEMO_USER.name }],
              },
            },
          };
        }),
      resetDemo: () => set({ created: [], changes: {} }),
    }),
    { name: "octify-business", version: 1 },
  ),
);

function mergeCase(item, change) {
  if (!change) return item;
  return { ...item, ...change, history: [...item.history, ...(change.events ?? [])] };
}

export function useBusinessCases() {
  const created = useBusinessStore((state) => state.created);
  const changes = useBusinessStore((state) => state.changes);
  return useMemo(
    () => [...created, ...DEMO_KYB_CASES].map((item) => mergeCase(item, changes[item.id])),
    [created, changes],
  );
}

syncAcrossTabs(useBusinessStore);

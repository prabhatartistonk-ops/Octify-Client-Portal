import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import { DEMO_KYB_CASES } from "../data/kybDemo";

/*
  KYB changes made in this browser during the UI phase. Demo cases stay as they are;
  each change is laid on top and also written to the case history.
*/
export const useKybStore = create(
  persist(
    (set) => ({
      changes: {},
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
      resetDemo: () => set({ changes: {} }),
    }),
    { name: "octify-kyb", version: 1 },
  ),
);

export function mergeCase(item, change) {
  if (!change) return item;
  return { ...item, ...change, history: [...item.history, ...(change.events ?? [])] };
}

export function useKybCases() {
  const changes = useKybStore((state) => state.changes);
  return useMemo(() => DEMO_KYB_CASES.map((item) => mergeCase(item, changes[item.id])), [changes]);
}

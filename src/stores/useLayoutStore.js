import { create } from "zustand";
import { persist } from "zustand/middleware";
import { syncAcrossTabs } from "../lib/crossTabSync";

// How the signed-in person likes the portal laid out: a narrow icon menu, and lists as tables or cards.
export const useLayoutStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      listView: "table",
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      toggleListView: () => set((state) => ({ listView: state.listView === "cards" ? "table" : "cards" })),
    }),
    { name: "octify-layout", version: 1 },
  ),
);

syncAcrossTabs(useLayoutStore);

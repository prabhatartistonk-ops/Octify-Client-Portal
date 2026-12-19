import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_WORKSPACES } from "../lib/demoData";

// Selected workspace and environment (sandbox or production). UI state only, as the TSAD allows.
export const useWorkspaceStore = create(
  persist(
    (set) => ({
      workspaceId: DEMO_WORKSPACES[0].id,
      environment: "sandbox",
      setWorkspace: (workspaceId) => set({ workspaceId }),
      setEnvironment: (environment) => set({ environment }),
    }),
    { name: "octify-workspace", version: 1 },
  ),
);

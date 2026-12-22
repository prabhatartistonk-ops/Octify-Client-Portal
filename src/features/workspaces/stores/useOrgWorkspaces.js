import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { DEMO_ORG_WORKSPACES } from "../data/workspacesDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const log = (actor, text) => useTeamStore.getState().log("workspaces", actor, text);

// Workspaces created and changed in this browser during the UI phase (PR-030 to PR-032).
export const useOrgWorkspaces = create(
  persist(
    (set, get) => ({
      workspaces: DEMO_ORG_WORKSPACES,

      create: (values, by) => {
        const id = `ws_${values.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .slice(0, 16)}_${Math.random().toString(36).slice(2, 5)}`;
        set((state) => ({
          workspaces: [
            ...state.workspaces,
            {
              id,
              ...values,
              status: "Active",
              createdAt: now(),
              createdBy: by,
              usage: { verifications: 0, spend: 0 },
              environment: "Sandbox Active",
            },
          ],
        }));
        log(by, `Created workspace ${values.name}`);
        return id;
      },
      update: (id, values, by) => {
        set((state) => ({
          workspaces: state.workspaces.map((item) => (item.id === id ? { ...item, ...values } : item)),
        }));
        log(
          by,
          `Changed the settings of workspace ${values.name ?? get().workspaces.find((item) => item.id === id)?.name}`,
        );
      },
      setActive: (id, active, by) => {
        const workspace = get().workspaces.find((item) => item.id === id);
        if (workspace.status === "Archived") return;
        set((state) => ({
          workspaces: state.workspaces.map((item) =>
            item.id === id
              ? { ...item, status: active ? "Active" : "Inactive", deactivatedAt: active ? null : now() }
              : item,
          ),
        }));
        log(by, `${active ? "Activated" : "Deactivated"} workspace ${workspace.name}`);
      },
      // Archiving keeps every record (PR-032); it only stops new work.
      archive: (id, by) => {
        const workspace = get().workspaces.find((item) => item.id === id);
        set((state) => ({
          workspaces: state.workspaces.map((item) =>
            item.id === id ? { ...item, status: "Archived", archivedAt: now(), archivedBy: by } : item,
          ),
        }));
        log(by, `Archived workspace ${workspace.name}`);
      },
    }),
    { name: "octify-workspaces", version: 1 },
  ),
);

export const activeWorkspaces = (workspaces) => workspaces.filter((item) => item.status === "Active");

syncAcrossTabs(useOrgWorkspaces);

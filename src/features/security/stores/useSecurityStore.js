import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { DEMO_ORG_SECURITY, DEMO_SECURITY_ALERTS } from "../data/securityDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const log = (actor, text) => useTeamStore.getState().log("team", actor, text);

// Company sign-in rules and security alerts changed in this browser during the UI phase.
export const useSecurityStore = create(
  persist(
    (set) => ({
      settings: DEMO_ORG_SECURITY,
      alerts: DEMO_SECURITY_ALERTS,

      saveSettings: (patch, userId, text) => {
        set((state) => ({ settings: { ...state.settings, ...patch } }));
        if (text) log(userId, text);
      },
      saveSso: (patch, userId, text) => {
        set((state) => ({ settings: { ...state.settings, sso: { ...state.settings.sso, ...patch } } }));
        if (text) log(userId, text);
      },
      reviewAlert: (id, userId) =>
        set((state) => ({
          alerts: state.alerts.map((item) =>
            item.id === id ? { ...item, status: "Reviewed", reviewedBy: userId, reviewedAt: now() } : item,
          ),
        })),
    }),
    { name: "octify-security", version: 1 },
  ),
);

syncAcrossTabs(useSecurityStore);

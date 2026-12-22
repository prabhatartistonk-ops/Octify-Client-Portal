import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { DEMO_BRANDING } from "../data/brandingDemo";
import { changedFields } from "../utils/branding";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const log = (actor, text) => useTeamStore.getState().log("branding", actor, text);

/*
  Branding edited in this browser during the UI phase. Changes stay in a draft, are previewed, and reach
  customers only when published (PR-291). The custom domain is checked before it can be switched on (PR-289).
*/
export const useBrandingStore = create(
  persist(
    (set, get) => ({
      ...DEMO_BRANDING,

      setDraft: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
      discard: () => set((state) => ({ draft: state.published })),
      publish: (userId) => {
        const { draft, published, versions } = get();
        const version = versions[0].version + 1;
        set({
          published: draft,
          versions: [
            { version, publishedAt: now(), publishedBy: userId, changes: changedFields(published, draft) },
            ...versions,
          ],
        });
        log(userId, `Published branding version ${version}`);
      },

      addDomain: (host, userId) => {
        set({
          domain: {
            host,
            status: "pending",
            addedAt: now(),
            addedBy: userId,
            token: `octify-verify=${Math.random().toString(16).slice(2, 14)}`,
          },
        });
        log(userId, `Added the custom domain ${host}`);
      },
      // Each check moves one step: DNS found and ownership confirmed, then the secure connection is ready.
      checkDomain: () =>
        set((state) => ({
          domain: {
            ...state.domain,
            checkedAt: now(),
            status:
              state.domain.status === "pending"
                ? "ownership"
                : state.domain.status === "ownership"
                  ? "ready"
                  : state.domain.status,
          },
        })),
      activateDomain: (userId) => {
        set((state) => ({ domain: { ...state.domain, status: "active", activatedAt: now() } }));
        log(userId, `Switched on the custom domain ${get().domain.host}`);
      },
      removeDomain: (userId) => {
        log(userId, `Removed the custom domain ${get().domain.host}`);
        set({ domain: null });
      },
    }),
    { name: "octify-branding", version: 1 },
  ),
);

syncAcrossTabs(useBrandingStore);

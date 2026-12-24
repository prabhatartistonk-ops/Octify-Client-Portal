import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_NOTIFICATIONS } from "../data/notificationDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

// Notifications read or unread in this browser during the UI phase.
export const useNotificationStore = create(
  persist(
    (set) => ({
      items: DEMO_NOTIFICATIONS,

      markRead: (id, read = true) =>
        set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, read } : item)) })),
      markAllRead: (ids) =>
        set((state) => ({
          items: state.items.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)),
        })),
    }),
    {
      name: "octify-notifications",
      version: 2,
      migrate: (state) => ({ items: state?.items ?? DEMO_NOTIFICATIONS }),
    },
  ),
);

syncAcrossTabs(useNotificationStore);

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_DELIVERIES, DEMO_NOTIFICATIONS, DEMO_PREFERENCES } from "../data/notificationDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

// Notifications, preferences and deliveries changed in this browser during the UI phase.
export const useNotificationStore = create(
  persist(
    (set) => ({
      items: DEMO_NOTIFICATIONS,
      preferences: DEMO_PREFERENCES,
      deliveries: DEMO_DELIVERIES,

      markRead: (id, read = true) =>
        set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, read } : item)) })),
      markAllRead: (ids) =>
        set((state) => ({
          items: state.items.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)),
        })),
      setPreference: (category, channel, on) =>
        set((state) => ({
          preferences: { ...state.preferences, [category]: { ...state.preferences[category], [channel]: on } },
        })),
      retryDelivery: (id) =>
        set((state) => ({
          deliveries: state.deliveries.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "Delivered",
                  attempts: item.attempts + 1,
                  at: new Date().toISOString(),
                  error: null,
                  nextRetryAt: null,
                }
              : item,
          ),
        })),
    }),
    { name: "octify-notifications", version: 1 },
  ),
);

syncAcrossTabs(useNotificationStore);

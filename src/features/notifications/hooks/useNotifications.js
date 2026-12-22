import { useMemo, useState } from "react";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { CATEGORIES } from "../data/notificationConfig";
import { useNotificationStore } from "../stores/useNotificationStore";

// Notifications the signed-in person may see (PR-336: notifications respect permissions).
export function useNotifications() {
  const role = useAuthStore((state) => state.user?.role);
  const items = useNotificationStore((state) => state.items);
  return useMemo(() => items.filter((item) => CATEGORIES[item.category]?.roles.includes(role)), [items, role]);
}

export function useUnreadCount() {
  return useNotifications().filter((item) => !item.read).length;
}

// The newest few, shaped for the Dashboard card.
export function useRecentNotifications(limit = 5) {
  const items = useNotifications();
  const [now] = useState(() => Date.now());
  return useMemo(
    () =>
      items.slice(0, limit).map((item) => ({
        id: item.id,
        title: item.title,
        category: CATEGORIES[item.category].label,
        minutesAgo: Math.max(0, Math.round((now - new Date(item.at).getTime()) / 60000)),
        unread: !item.read,
      })),
    [items, limit, now],
  );
}

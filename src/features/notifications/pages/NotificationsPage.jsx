import { Navigate, Route, Routes } from "react-router-dom";
import NotificationCentrePage from "./NotificationCentrePage";

export default function NotificationsPage() {
  return (
    <Routes>
      <Route index element={<NotificationCentrePage />} />
      <Route path="*" element={<Navigate to="/notifications" replace />} />
    </Routes>
  );
}

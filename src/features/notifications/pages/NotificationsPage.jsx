import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Notifications screens (screen guide section 19.1, 19.2).
export default function NotificationsPage() {
  return (
    <ModulePlaceholder
      title="Notifications"
      description="All alerts and updates for your account."
      guideSection="19.1, 19.2"
      prd="PR-331 to PR-336"
      screens={["Notification centre", "Notification preferences"]}
    />
  );
}

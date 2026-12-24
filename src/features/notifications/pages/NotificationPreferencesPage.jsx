import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "../../../components/ui/PageHeader";
import { DeliveryHistory, NotificationPreferences } from "../components/NotificationPreferences";

// Notification preferences per category and channel, and delivery history (PR-333, PR-334, PR-336).
export default function NotificationPreferencesPage() {
  return (
    <>
      <Link
        to="/notifications"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Notifications
      </Link>
      <PageHeader
        title="Notification preferences"
        description="Choose what you're told about and where. Security alerts and legal account notices are always sent."
      />
      <div className="flex max-w-4xl flex-col gap-6">
        <NotificationPreferences />
        <DeliveryHistory />
      </div>
    </>
  );
}

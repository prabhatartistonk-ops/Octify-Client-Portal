import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { PageHeader } from "../../../components/ui/PageHeader";
import { EnvBadge } from "../components/DevParts";
import { useDevContext } from "../hooks/useDevContext";
import ApiKeysPage from "./ApiKeysPage";
import EndpointDetailPage from "./EndpointDetailPage";
import KeyDetailPage from "./KeyDetailPage";
import LogsPage from "./LogsPage";
import OverviewPage from "./OverviewPage";
import SandboxPage from "./SandboxPage";
import SdksPage from "./SdksPage";
import WebhooksPage from "./WebhooksPage";

// Developer Tools, screen guide section 10 (PR-218 to PR-264). Each page is also listed under the menu item.
export default function DevelopersPage() {
  const { environment, canManage } = useDevContext();
  return (
    <>
      <PageHeader
        title="Developer Tools"
        description="API keys, webhooks, request logs, SDKs and sandbox tools for connecting your systems to Octify."
        actions={
          <span className="flex items-center gap-2 text-sm text-muted">
            Showing <EnvBadge environment={environment} />
          </span>
        }
      />
      {!canManage && (
        <div className="mb-5">
          <Alert tone="info">
            You can view Developer Tools. Only Admins and Developers can change keys, webhooks and sandbox tools.
          </Alert>
        </div>
      )}
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="keys" element={<ApiKeysPage />} />
        <Route path="keys/:keyId" element={<KeyDetailPage />} />
        <Route path="webhooks/*" element={<WebhooksRoutes />} />
        <Route path="logs" element={<LogsPage />} />
        <Route path="sdks" element={<SdksPage />} />
        <Route path="sandbox" element={<SandboxPage />} />
        <Route path="*" element={<Navigate to="overview" replace />} />
      </Routes>
    </>
  );
}

function WebhooksRoutes() {
  return (
    <Routes>
      <Route index element={<WebhooksPage view="endpoints" />} />
      <Route path="deliveries" element={<WebhooksPage view="deliveries" />} />
      <Route path=":endpointId" element={<EndpointDetailPage />} />
    </Routes>
  );
}

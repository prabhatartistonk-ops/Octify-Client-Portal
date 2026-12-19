import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Developer Tools screens (screen guide section 10).
export default function DevelopersPage() {
  return (
    <ModulePlaceholder
      title="Developer Tools"
      description="API keys, webhooks, request logs, sandbox tools and SDKs."
      guideSection="10"
      prd="PR-218 to PR-264"
      screens={[
        "Developer overview",
        "API keys",
        "Webhook endpoints",
        "Webhook delivery logs and replay",
        "API request logs",
        "Sandbox tools",
        "SDK information",
      ]}
    />
  );
}

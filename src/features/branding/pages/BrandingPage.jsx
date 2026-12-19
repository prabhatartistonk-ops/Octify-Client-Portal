import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Branding screens (screen guide section 17).
export default function BrandingPage() {
  return (
    <ModulePlaceholder
      title="Branding"
      description="Brand the customer verification screens."
      guideSection="17"
      prd="PR-287 to PR-292"
      screens={["Logo and colours", "Messages and languages", "Custom domain", "Redirect URLs", "Branding preview"]}
    />
  );
}

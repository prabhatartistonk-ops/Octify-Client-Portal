import { ModulePlaceholder } from "../../../components/ui/ModulePlaceholder";

// TODO: replace the placeholder with the real Storage screens (screen guide section 12).
export default function StoragePage() {
  return (
    <ModulePlaceholder
      title="Storage"
      description="Choose where verification data is stored and how long it is kept."
      guideSection="12"
      prd="PR-265 to PR-286"
      screens={[
        "Storage overview",
        "Connect storage wizard",
        "Storage health and failures",
        "Storage migration",
        "Storage access logs",
        "Retention settings",
        "Data requests",
      ]}
    />
  );
}

import { Select } from "../../../../../components/ui/Select";
import { marketName, marketOf } from "../../../data/markets";
import { CheckGroup, FixedRules, Switch } from "../parts";

export function GovernmentFields({ settings, set, config }) {
  const accepted = config.countries.map((code) => ({
    code,
    offered: marketOf(code)?.services.includes("government"),
    documents: (config.documents[code] ?? []).filter((id) =>
      marketOf(code)
        ?.documents.find((item) => item.id === id)
        ?.methods.includes("Government database"),
    ),
  }));
  return (
    <>
      <div>
        <p className="text-sm font-medium text-ink">Where it's available</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm">
          {accepted.map((item) => (
            <li key={item.code} className="flex items-center justify-between gap-3">
              <span className="text-ink">{marketName(item.code)}</span>
              <span className={item.offered && item.documents.length ? "text-success" : "text-muted"}>
                {item.offered && item.documents.length
                  ? item.documents
                      .map((id) => marketOf(item.code).documents.find((doc) => doc.id === id).label)
                      .join(", ")
                  : "Not available"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          Depends on the country, document, provider, your eligibility and the customer's authorisation.
        </p>
      </div>
      <Switch
        label="Ask the customer to authorise the check"
        hint="Required by law for this source, so it can't be turned off."
        checked
        onChange={() => {}}
        disabled
      />
      <CheckGroup
        label="Details to match"
        options={["Full name", "Date of birth", "Address", "Document number"]}
        values={settings.matchFields}
        onChange={(matchFields) => set({ matchFields })}
      />
      <Select
        label="If the service doesn't respond"
        name="govFailure"
        options={[
          { value: "review", label: "Retry, then send to manual review" },
          { value: "continue", label: "Retry, then continue and mark as Not checked" },
        ]}
        value={settings.onFailure}
        onChange={(onFailure) => set({ onFailure })}
        hint="A failure is recorded and is never reported as a match."
      />
      <FixedRules
        title="How results are shown"
        items={[
          "Status, matched and mismatched details, provider reference, time and method",
          "Only the details needed are sent, through authorised integrations",
          "Kept apart from image analysis and OCR. An image check is never called an official match",
        ]}
      />
    </>
  );
}

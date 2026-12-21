import { useState } from "react";
import { ChevronDown, FileText, Lock } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../../components/motion/Animated";
import { Badge } from "../../../../components/ui/Badge";
import { Button } from "../../../../components/ui/Button";
import { Modal } from "../../../../components/ui/Modal";
import { cn } from "../../../../lib/utils";
import { MARKETS, marketName } from "../../data/markets";
import { STEP_LIBRARY } from "../../data/workflowsConfig";
import { Section } from "./parts";

/*
  8.2 Country and document settings (PR-051, PR-082 to PR-087): accepted markets with their configuration,
  accepted documents with their rules and versions, and the steps some countries add. Only what Octify has
  enabled for the account can be chosen; documents still being validated are marked.
*/
export function CountriesSection({ workflow, config, readOnly, onChange, onGoTo }) {
  const [open, setOpen] = useState(config.countries[0] ?? null);
  const [details, setDetails] = useState(null);
  const countryRules = config.conditions.filter((rule) => rule.field === "country" && rule.action === "addStep");

  const toggleCountry = (code, on) => {
    const found = MARKETS.find((item) => item.code === code);
    onChange({
      ...config,
      countries: on ? [...config.countries, code] : config.countries.filter((item) => item !== code),
      documents: on
        ? { ...config.documents, [code]: found.documents.filter((item) => item.available).map((item) => item.id) }
        : Object.fromEntries(Object.entries(config.documents).filter(([key]) => key !== code)),
    });
    if (on) setOpen(code);
  };
  const toggleDocument = (code, id, on) => {
    const list = config.documents[code] ?? [];
    onChange({
      ...config,
      documents: { ...config.documents, [code]: on ? [...list, id] : list.filter((item) => item !== id) },
    });
  };
  const setVersions = (id, versions) =>
    onChange({
      ...config,
      documentRules: { ...config.documentRules, [id]: { ...config.documentRules[id], versions } },
    });

  const markets = [...MARKETS].sort((a, b) => Number(b.available) - Number(a.available));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Section
        title="Accepted countries and documents"
        description={`${config.countries.length} ${config.countries.length === 1 ? "market" : "markets"} accepted. Customers only see the countries and documents you accept.`}
      >
        <ul className="-mx-5 -my-4 divide-y divide-line">
          {markets.map((market) => {
            const accepted = config.countries.includes(market.code);
            const chosen = config.documents[market.code] ?? [];
            const expanded = open === market.code && accepted;
            return (
              <li key={market.code}>
                <div className="flex items-center gap-3 px-5 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Accept ${market.name}`}
                    checked={accepted}
                    disabled={readOnly || (!market.available && !accepted)}
                    onChange={(event) => toggleCountry(market.code, event.target.checked)}
                    className="size-4 accent-brand"
                  />
                  <button
                    type="button"
                    disabled={!accepted}
                    onClick={() => setOpen(expanded ? null : market.code)}
                    aria-expanded={expanded}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-default"
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm font-medium", market.available ? "text-ink" : "text-muted")}>
                        {market.name} <span className="font-normal text-muted">· {market.code}</span>
                      </span>
                      <span className="block text-xs text-muted">
                        {!market.available
                          ? "Not available to your account yet"
                          : accepted
                            ? `${chosen.length} of ${market.documents.length} documents accepted`
                            : `${market.documents.length} documents · ${market.languages.join(", ")}`}
                      </span>
                    </span>
                    {!market.available && <Lock className="size-4 text-muted" aria-hidden="true" />}
                    {accepted && (
                      <ChevronDown
                        className={cn("size-4 text-muted transition-transform", expanded && "rotate-180")}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <AnimatedCollapse>
                      <div className="mx-5 mb-4 flex flex-col gap-3">
                        <MarketFacts market={market} />
                        <ul className="divide-y divide-line rounded-xl border border-line">
                          {market.documents.map((item) => {
                            const on = chosen.includes(item.id);
                            const versions =
                              config.documentRules[item.id]?.versions ?? item.versions.map((entry) => entry.name);
                            return (
                              <li key={item.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                                <input
                                  type="checkbox"
                                  aria-label={`Accept ${item.label}`}
                                  checked={on}
                                  disabled={readOnly || (!item.available && !on)}
                                  onChange={(event) => toggleDocument(market.code, item.id, event.target.checked)}
                                  className="mt-0.5 size-4 accent-brand"
                                />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      "flex flex-wrap items-center gap-2 text-sm font-medium",
                                      item.available ? "text-ink" : "text-muted",
                                    )}
                                  >
                                    {item.label}
                                    {!item.validated && <Badge tone="warning">Being validated</Badge>}
                                    {!item.available && item.validated && <Badge>Switched off</Badge>}
                                  </p>
                                  <p className="text-xs text-muted">
                                    {item.type} · Capture: {item.sides}
                                    {item.note && ` · ${item.note}`}
                                  </p>
                                  {on && item.versions.length > 1 && (
                                    <fieldset disabled={readOnly} className="mt-2">
                                      <legend className="text-xs text-ink-soft">Accepted versions</legend>
                                      <div className="mt-1 flex flex-wrap gap-3">
                                        {item.versions.map(({ name }) => (
                                          <label key={name} className="flex items-center gap-2 text-xs text-ink-soft">
                                            <input
                                              type="checkbox"
                                              checked={versions.includes(name)}
                                              onChange={(event) =>
                                                setVersions(
                                                  item.id,
                                                  event.target.checked
                                                    ? [...versions, name]
                                                    : versions.filter((entry) => entry !== name),
                                                )
                                              }
                                              className="size-3.5 accent-brand"
                                            />
                                            {name}
                                          </label>
                                        ))}
                                      </div>
                                    </fieldset>
                                  )}
                                </div>
                                <Button size="sm" variant="ghost" onClick={() => setDetails({ market, item })}>
                                  <FileText className="size-4" aria-hidden="true" />
                                  Details
                                </Button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </AnimatedCollapse>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </Section>

      <div className="flex flex-col gap-5">
        <Section title="Country-specific steps" description="Extra steps for customers from some countries.">
          {countryRules.length ? (
            <ul className="flex flex-col gap-2 text-sm">
              {countryRules.map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-surface-muted/60 px-3 py-2"
                >
                  <span className="text-ink">{marketName(rule.value)}</span>
                  <span className="text-ink-soft">adds {STEP_LIBRARY[rule.target]?.label ?? "a step"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">None. Every accepted country follows the same steps.</p>
          )}
          <button
            type="button"
            onClick={() => onGoTo("rules")}
            className="mt-3 text-sm font-semibold text-brand-fg hover:underline"
          >
            {readOnly ? "See the rules" : "Add or change on the Rules tab"}
          </button>
        </Section>
        <Section title="How documents are handled">
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-soft">
            <li>Identity documents are captured live with the camera. Gallery uploads aren't allowed.</li>
            <li>Each document has its own sides, versions, OCR fields and expiry rules. Open Details to see them.</li>
            <li>
              Octify enables, switches off or restricts documents. A switched-off document can't be used by new
              sessions.
            </li>
            <li>Documents marked "Being validated" can't be used until validation finishes.</li>
            {workflow.type === "kyb" && <li>For business workflows, countries decide which registries are checked.</li>}
          </ul>
        </Section>
      </div>

      <AnimatePresence>
        {details && (
          <DocumentDetailsModal market={details.market} item={details.item} onClose={() => setDetails(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// Market configuration (PR-082), shown when a market is opened.
function MarketFacts({ market }) {
  const facts = [
    ["Languages", market.languages.join(", ")],
    ["Currencies", market.currencies.join(", ")],
    [
      "Services",
      market.services
        .map((key) => STEP_LIBRARY[key]?.label)
        .filter(Boolean)
        .join(", "),
    ],
    ["Data residency", market.residency],
    ["Data retention", market.retention],
  ];
  return (
    <div className="rounded-xl bg-surface-muted/60 p-3.5">
      <dl className="grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className={label === "Services" ? "sm:col-span-2" : undefined}>
            <dt className="text-muted">{label}</dt>
            <dd className="mt-0.5 text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {market.localRequirements.length > 0 && (
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-4 text-xs text-ink-soft">
          {market.localRequirements.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Everything known about one document and its versions (PR-084 to PR-086). Read only: Octify maintains these.
function DocumentDetailsModal({ market, item, onClose }) {
  const rows = [
    ["Type", item.type],
    ["Issuing country", market.name],
    ["Required sides", item.sides],
    ["Required OCR fields", item.fields.required.join(", ")],
    ["Optional OCR fields", item.fields.optional.join(", ") || "None"],
    ["Number format", item.numberFormat],
    ["Expiry", item.expiry],
    ["Validation", item.validation.join(", ")],
    ["Verification methods", item.methods.join(", ")],
    ["Languages", (item.languages ?? market.languages).join(", ")],
    ["Availability", !item.validated ? "Being validated" : item.available ? "Available" : "Switched off by Octify"],
  ];
  return (
    <Modal
      title={item.label}
      description={`${market.name} · maintained by Octify`}
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr]">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-sm text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-5 text-sm font-semibold text-ink">Versions</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {item.versions.map((entry) => (
          <li key={entry.name} className="rounded-xl border border-line p-3.5 text-sm">
            <p className="font-medium text-ink">{entry.name}</p>
            <p className="mt-1 text-ink-soft">{entry.layout}</p>
            <p className="mt-1 text-xs text-muted">
              Security features: {entry.security.join(", ")} · Capture: {entry.capture ?? item.sides}
            </p>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
